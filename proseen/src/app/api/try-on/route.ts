import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { cacheKey, runTryOn } from "@/lib/fal";
import { deductCredits } from "@/lib/credits";

async function currentUser() {
  const raw = (await cookies()).get("tryon_session")?.value;
  if (!raw) return null;
  const dot = raw.indexOf(".");
  if (dot < 1) return null;
  const id = raw.slice(0, dot);
  const token = raw.slice(dot + 1);
  const expected = createHash("sha256")
    .update(`${id}:${process.env.NEXTAUTH_SECRET || "dev-secret"}`)
    .digest("hex");
  if (
    token.length !== expected.length ||
    !timingSafeEqual(Buffer.from(token), Buffer.from(expected))
  )
    return null;
  return prisma.user.findUnique({ where: { id } });
}

const schema = z.object({
  personImageUrl: z.string().url(),
  garmentImageUrl: z.string().url(),
  model: z.enum(["FASHN", "FLUX"]),
});

export async function POST(req: Request) {
  try {
    const input = schema.parse(await req.json());
    const user = await currentUser();
    if (!user)
      return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });

    const key = cacheKey(input.personImageUrl, input.garmentImageUrl, input.model);
    const cached = await prisma.tryOnJob.findFirst({
      where: { cacheKey: key, resultUrl: { not: null } },
    });

    if (cached) {
      await prisma.tryOnHistory.create({
        data: {
          userId: user.id,
          garmentRef: input.garmentImageUrl,
          imageUrl: cached.resultUrl!,
        },
      });
      return NextResponse.json({ resultUrl: cached.resultUrl, cached: true });
    }

    const cost = input.model === "FASHN" ? 3 : 1;
    await deductCredits(user.id, cost, `پرو مجازی ${input.model}`);

    const result = await runTryOn(
      input.model,
      input.personImageUrl,
      input.garmentImageUrl
    );
    if (!result) throw new Error("Fal returned no image");

    const job = await prisma.tryOnJob.create({
      data: {
        userId: user.id,
        ...input,
        resultUrl: result,
        model: input.model,
        creditCost: cost,
        cacheKey: key,
      },
    });

    await prisma.tryOnHistory.create({
      data: {
        userId: user.id,
        garmentRef: input.garmentImageUrl,
        imageUrl: job.resultUrl!,
      },
    });

    return NextResponse.json({ resultUrl: job.resultUrl });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "خطا در ساخت تصویر" },
      { status: 400 }
    );
  }
}
