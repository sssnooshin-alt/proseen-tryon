import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const itemSchema = z.object({
  imageUrl: z.string().url(),
  category: z.string().min(1),
  brand: z.string().optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

const profileSchema = z.object({
  height: z.number().nullable().optional(),
  weight: z.number().nullable().optional(),
  chest: z.number().nullable().optional(),
  waist: z.number().nullable().optional(),
  hips: z.number().nullable().optional(),
  shoulderWidth: z.number().nullable().optional(),
  inseam: z.number().nullable().optional(),
  shoeSize: z.number().nullable().optional(),
  fitPreference: z.enum(["TIGHT", "REGULAR", "LOOSE"]).nullable().optional(),
  bodyShape: z.enum(["HOURGLASS", "PEAR", "APPLE", "RECTANGLE", "INVERTED_TRIANGLE", "OTHER"]).nullable().optional(),
  skinTone: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

async function currentUser() {
  const store = await cookies(); // ✅ Next.js 15
  const raw = store.get("tryon_session")?.value;
  if (!raw) return null;
  const dot = raw.indexOf(".");
  if (dot < 1) return null;
  const id = raw.slice(0, dot);
  const token = raw.slice(dot + 1);
  const expected = createHash("sha256")
    .update(`${id}:${process.env.NEXTAUTH_SECRET || "dev-secret"}`)
    .digest("hex");
  if (token.length !== expected.length || !timingSafeEqual(Buffer.from(token), Buffer.from(expected)))
    return null;
  return prisma.user.findUnique({ where: { id } });
}

export async function GET() {
  const u = await currentUser();
  if (!u) return NextResponse.json({ items: [], profile: null, history: [] });
  const [items, profile, history] = await Promise.all([
    prisma.wardrobeItem.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" } }),
    prisma.sizeProfile.findUnique({ where: { userId: u.id } }),
    prisma.tryOnHistory.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  return NextResponse.json({ items, profile, history });
}

export async function POST(req: Request) {
  try {
    const u = await currentUser();
    if (!u) return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    const body = await req.json();
    if (body.action === "profile") {
      const data = profileSchema.parse(body.profile);
      const profile = await prisma.sizeProfile.upsert({
        where: { userId: u.id },
        create: { ...data, userId: u.id },
        update: data,
      });
      return NextResponse.json({ profile });
    }
    if (body.action === "history") {
      const data = z.object({ garmentRef: z.string(), imageUrl: z.string().url() }).parse(body);
      const history = await prisma.tryOnHistory.create({
        data: { userId: u.id, garmentRef: data.garmentRef, imageUrl: data.imageUrl },
      });
      return NextResponse.json({ history }, { status: 201 });
    }
    const data = itemSchema.parse(body);
    return NextResponse.json(
      { item: await prisma.wardrobeItem.create({ data: { ...data, userId: u.id } }) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "اطلاعات واردشده معتبر نیست" }, { status: 400 });
  }
}
