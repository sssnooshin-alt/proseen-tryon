<?php
if (!defined('ABSPATH')) {
    exit;
}

/** Frontend try-on widget and WooCommerce purchase notifications. */
class ProSeen TryOn_Product {
    private $option_name = 'ProSeen TryOn_settings';

    public function __construct() {
        add_action('wp_enqueue_scripts', array($this, 'enqueue_assets'));
        add_action('woocommerce_after_add_to_cart_button', array($this, 'render_tryon_button'));
        add_action('woocommerce_thankyou', array($this, 'send_purchase_webhook'), 10, 1);
    }

    private function get_settings() {
        $settings = get_option($this->option_name, array());
        return is_array($settings) ? $settings : array();
    }

    public function enqueue_assets() {
        if (!function_exists('is_product') || !is_product()) {
            return;
        }
        $settings = $this->get_settings();
        $api_base_url = isset($settings['api_base_url']) ? untrailingslashit($settings['api_base_url']) : '';
        wp_enqueue_style('ProSeen TryOn-frontend', ProSeen TryOn_URL . 'assets/css/ProSeen TryOn-frontend.css', array(), ProSeen TryOn_VERSION);
        wp_enqueue_script('ProSeen TryOn-frontend', ProSeen TryOn_URL . 'assets/js/ProSeen TryOn-frontend.js', array(), ProSeen TryOn_VERSION, true);
        $product_image = '';
        $product_id = get_queried_object_id();
        if ($product_id) {
            $product_image = get_the_post_thumbnail_url($product_id, 'full');
        }
        wp_localize_script('ProSeen TryOn-frontend', 'ProSeen TryOn_vars', array(
            'api_url' => esc_url_raw($api_base_url . '/api/try-on'),
            'product_image' => $product_image ? esc_url_raw($product_image) : '',
            'strings' => array(
                'uploadPhoto' => __('Please choose a photo first.', 'proseen-tryon'),
                'error' => __('Try-on could not be completed. Please try again.', 'proseen-tryon'),
            ),
        ));
    }

    public function render_tryon_button() {
        if (!function_exists('is_product') || !is_product()) {
            return;
        }
        ?>
        <button type="button" class="button alt ProSeen TryOn-open" aria-haspopup="dialog" aria-controls="ProSeen TryOn-modal">
            <?php echo esc_html__('Try On', 'proseen-tryon'); ?>
        </button>
        <div id="ProSeen TryOn-modal" class="ProSeen TryOn-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="ProSeen TryOn-modal-title">
            <div class="ProSeen TryOn-modal__backdrop" data-ProSeen TryOn-close></div>
            <div class="ProSeen TryOn-modal__box" role="document">
                <button type="button" class="ProSeen TryOn-modal__close" data-ProSeen TryOn-close aria-label="<?php echo esc_attr__('Close', 'proseen-tryon'); ?>">&times;</button>
                <h2 id="ProSeen TryOn-modal-title"><?php echo esc_html__('ProSeen', 'proseen-tryon'); ?></h2>
                <form class="ProSeen TryOn-form">
                    <?php wp_nonce_field('ProSeen TryOn_tryon', 'ProSeen TryOn_tryon_nonce'); ?>
                    <label for="ProSeen TryOn-user-photo"><?php echo esc_html__('Upload your photo', 'proseen-tryon'); ?></label>
                    <input id="ProSeen TryOn-user-photo" name="user_photo" type="file" accept="image/*" required />
                    <button class="button alt ProSeen TryOn-submit" type="submit"><?php echo esc_html__('Generate Try-On', 'proseen-tryon'); ?></button>
                </form>
                <div class="ProSeen TryOn-loading" hidden><span class="ProSeen TryOn-spinner" aria-hidden="true"></span> <?php echo esc_html__('Generating your preview…', 'proseen-tryon'); ?></div>
                <p class="ProSeen TryOn-error" role="alert" hidden></p>
                <div class="ProSeen TryOn-result" hidden><img class="ProSeen TryOn-result__image" alt="<?php echo esc_attr__('ProSeen result', 'proseen-tryon'); ?>" /></div>
            </div>
        </div>
        <?php
    }

    public function send_purchase_webhook($order_id) {
        if (!$order_id || !function_exists('wc_get_order')) {
            return;
        }
        $settings = $this->get_settings();
        $base_url = isset($settings['api_base_url']) ? untrailingslashit($settings['api_base_url']) : '';
        if (empty($base_url)) {
            return;
        }
        $order = wc_get_order($order_id);
        if (!$order) {
            return;
        }
        $payload = array(
            'order_id' => (int) $order->get_id(),
            'total' => (string) $order->get_total(),
            'currency' => sanitize_text_field($order->get_currency()),
            'items' => array(),
        );
        foreach ($order->get_items() as $item) {
            $product = $item->get_product();
            $payload['items'][] = array(
                'product_id' => $product ? (int) $product->get_id() : 0,
                'quantity' => (int) $item->get_quantity(),
            );
        }
        $body = wp_json_encode($payload);
        $headers = array('Content-Type' => 'application/json');
        if (!empty($settings['api_key'])) {
            $headers['Authorization'] = 'Bearer ' . sanitize_text_field($settings['api_key']);
        }
        if (!empty($settings['webhook_secret'])) {
            $headers['X-ProSeen TryOn-Signature'] = hash_hmac('sha256', $body, $settings['webhook_secret']);
        }
        wp_remote_post($base_url . '/api/webhooks/woocommerce', array(
            'timeout' => 10,
            'headers' => $headers,
            'body' => $body,
            'data_format' => 'body',
        ));
    }
}
