=== ProSeen Virtual Try-On for WooCommerce ===
Contributors: ProSeen
Tags: woocommerce, ai, virtual try-on, fashion
Requires at least: 5.8
Tested up to: 6.6
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Add the ProSeen virtual try-on experience to WooCommerce product pages and receive signed A/B test results from your SaaS service.

== Description ==

ProSeen Virtual Try-On for WooCommerce adds a Try On button to single product pages. Customers can upload a photo and submit it with the product image to your configured SaaS API. Purchase notifications and signed A/B test result collection are also supported.

== Installation ==

1. Upload the `proseen-tryon` folder to the `/wp-content/plugins/` directory, or upload the plugin ZIP through the WordPress Plugins screen.
2. Activate the plugin through the 'Plugins' screen in WordPress.
3. Open WooCommerce → ProSeen and configure the API Base URL, API Key, A/B Testing option, and Webhook Secret.
4. Configure the SaaS service to send signed A/B results to `/wp-json/ProSeen TryOn/v1/ab-result`.

== Frequently Asked Questions ==

= What response should the try-on API return? =

The endpoint should return JSON with a `result_image`, `image_url`, or `result` field containing the generated image URL.

= How are A/B result requests authenticated? =

Send the raw JSON body with an `X-ProSeen TryOn-Signature` header containing its HMAC-SHA256 signature using the configured Webhook Secret. The prefix `sha256=` is also accepted.

== Changelog ==

= 1.0.0 =
* Initial release with product-page try-on modal, WooCommerce purchase webhooks, and signed A/B result reporting.
