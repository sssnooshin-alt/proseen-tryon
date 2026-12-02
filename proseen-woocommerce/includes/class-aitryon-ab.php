<?php
if (!defined('ABSPATH')) {
    exit;
}

/** Signed REST endpoint for A/B polling results. */
class ProSeen TryOn_AB {
    private $option_name = 'ProSeen TryOn_settings';

    public function __construct() {
        add_action('rest_api_init', array($this, 'register_routes'));
    }

    public function register_routes() {
        register_rest_route('ProSeen TryOn/v1', '/ab-result', array(
            'methods' => WP_REST_Server::CREATABLE,
            'callback' => array($this, 'receive_result'),
            'permission_callback' => '__return_true',
        ));
    }

    public function receive_result(WP_REST_Request $request) {
        $settings = get_option($this->option_name, array());
        $secret = is_array($settings) && isset($settings['webhook_secret']) ? (string) $settings['webhook_secret'] : '';
        if ('' === $secret) {
            return new WP_Error('ProSeen TryOn_missing_secret', __('Webhook secret is not configured.', 'proseen-tryon'), array('status' => 403));
        }
        $body = $request->get_body();
        $signature = (string) $request->get_header('x-ProSeen TryOn-signature');
        $signature = preg_replace('/^sha256=/i', '', $signature);
        $expected = hash_hmac('sha256', $body, $secret);
        if ('' === $signature || !hash_equals($expected, $signature)) {
            return new WP_Error('ProSeen TryOn_invalid_signature', __('Invalid webhook signature.', 'proseen-tryon'), array('status' => 403));
        }
        $data = json_decode($body, true);
        if (!is_array($data) || empty($data['test_id']) || empty($data['variant']) || !isset($data['votes']) || !is_numeric($data['votes'])) {
            return new WP_Error('ProSeen TryOn_invalid_payload', __('Payload must include test_id, variant, and numeric votes.', 'proseen-tryon'), array('status' => 400));
        }
        $test_id = sanitize_text_field($data['test_id']);
        $variant = sanitize_text_field($data['variant']);
        $votes = max(0, absint($data['votes']));
        if ('' === $test_id || '' === $variant) {
            return new WP_Error('ProSeen TryOn_invalid_payload', __('Test ID and variant are required.', 'proseen-tryon'), array('status' => 400));
        }
        global $wpdb;
        $table_name = $wpdb->prefix . 'ProSeen TryOn_ab_results';
        $inserted = $wpdb->insert(
            $table_name,
            array(
                'test_id' => $test_id,
                'variant' => $variant,
                'votes' => $votes,
                'created_at' => current_time('mysql', true),
            ),
            array('%s', '%s', '%d', '%s')
        );
        if (false === $inserted) {
            return new WP_Error('ProSeen TryOn_database_error', __('Could not store A/B result.', 'proseen-tryon'), array('status' => 500));
        }
        return new WP_REST_Response(array('success' => true, 'id' => (int) $wpdb->insert_id), 201);
    }
}
