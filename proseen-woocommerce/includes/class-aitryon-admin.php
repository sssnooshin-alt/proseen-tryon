<?php
if (!defined('ABSPATH')) {
    exit;
}

/** Admin settings and report screens. */
class ProSeen TryOn_Admin {
    private $option_name = 'ProSeen TryOn_settings';

    public function __construct() {
        add_action('admin_menu', array($this, 'add_menu_pages'));
    }

    public function add_menu_pages() {
        add_submenu_page(
            'woocommerce',
            __('ProSeen Settings', 'proseen-tryon'),
            __('ProSeen', 'proseen-tryon'),
            'manage_woocommerce',
            'ProSeen TryOn-settings',
            array($this, 'render_settings_page')
        );
        add_submenu_page(
            'woocommerce',
            __('ProSeen Results', 'proseen-tryon'),
            __('ProSeen Results', 'proseen-tryon'),
            'manage_woocommerce',
            'ProSeen TryOn-results',
            array($this, 'render_results_page')
        );
    }

    private function get_settings() {
        $settings = get_option($this->option_name, array());
        return is_array($settings) ? $settings : array();
    }

    public function render_settings_page() {
        if (!current_user_can('manage_woocommerce')) {
            return;
        }

        $saved = false;
        if ('POST' === $_SERVER['REQUEST_METHOD'] && isset($_POST['ProSeen TryOn_save_settings'])) {
            check_admin_referer('ProSeen TryOn_save_settings_action', 'ProSeen TryOn_settings_nonce');
            $settings = array(
                'api_base_url' => isset($_POST['api_base_url']) ? esc_url_raw(trim(wp_unslash($_POST['api_base_url']))) : '',
                'api_key' => isset($_POST['api_key']) ? sanitize_text_field(wp_unslash($_POST['api_key'])) : '',
                'enable_ab_testing' => isset($_POST['enable_ab_testing']) ? 1 : 0,
                'webhook_secret' => isset($_POST['webhook_secret']) ? sanitize_text_field(wp_unslash($_POST['webhook_secret'])) : '',
            );
            update_option($this->option_name, $settings);
            $saved = true;
        }

        $settings = $this->get_settings();
        $api_base_url = isset($settings['api_base_url']) ? $settings['api_base_url'] : '';
        $api_key = isset($settings['api_key']) ? $settings['api_key'] : '';
        $enable_ab_testing = !empty($settings['enable_ab_testing']);
        $webhook_secret = isset($settings['webhook_secret']) ? $settings['webhook_secret'] : '';
        ?>
        <div class="wrap">
            <h1><?php echo esc_html__('ProSeen Settings', 'proseen-tryon'); ?></h1>
            <?php if ($saved) : ?>
                <div class="notice notice-success is-dismissible"><p><?php echo esc_html__('Settings saved.', 'proseen-tryon'); ?></p></div>
            <?php endif; ?>
            <form method="post" action="">
                <?php wp_nonce_field('ProSeen TryOn_save_settings_action', 'ProSeen TryOn_settings_nonce'); ?>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><label for="api_base_url"><?php echo esc_html__('API Base URL', 'proseen-tryon'); ?></label></th>
                        <td><input class="regular-text" type="url" id="api_base_url" name="api_base_url" value="<?php echo esc_attr($api_base_url); ?>" placeholder="https://api.example.com" /></td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="api_key"><?php echo esc_html__('API Key', 'proseen-tryon'); ?></label></th>
                        <td><input class="regular-text" type="password" id="api_key" name="api_key" value="<?php echo esc_attr($api_key); ?>" autocomplete="new-password" /></td>
                    </tr>
                    <tr>
                        <th scope="row"><?php echo esc_html__('Enable A/B Testing', 'proseen-tryon'); ?></th>
                        <td><label><input type="checkbox" name="enable_ab_testing" value="1" <?php checked($enable_ab_testing); ?> /> <?php echo esc_html__('Enable A/B result collection', 'proseen-tryon'); ?></label></td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="webhook_secret"><?php echo esc_html__('Webhook Secret', 'proseen-tryon'); ?></label></th>
                        <td><input class="regular-text" type="password" id="webhook_secret" name="webhook_secret" value="<?php echo esc_attr($webhook_secret); ?>" autocomplete="new-password" /></td>
                    </tr>
                </table>
                <?php submit_button(__('Save Settings', 'proseen-tryon'), 'primary', 'ProSeen TryOn_save_settings'); ?>
            </form>
        </div>
        <?php
    }

    public function render_results_page() {
        if (!current_user_can('manage_woocommerce')) {
            return;
        }
        global $wpdb;
        $table_name = $wpdb->prefix . 'ProSeen TryOn_ab_results';
        $results = $wpdb->get_results("SELECT test_id, variant, votes, created_at FROM {$table_name} ORDER BY created_at DESC LIMIT 200"); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
        ?>
        <div class="wrap">
            <h1><?php echo esc_html__('ProSeen Results', 'proseen-tryon'); ?></h1>
            <table class="widefat striped">
                <thead><tr>
                    <th><?php echo esc_html__('Test ID', 'proseen-tryon'); ?></th>
                    <th><?php echo esc_html__('Variant', 'proseen-tryon'); ?></th>
                    <th><?php echo esc_html__('Votes', 'proseen-tryon'); ?></th>
                    <th><?php echo esc_html__('Timestamp', 'proseen-tryon'); ?></th>
                </tr></thead>
                <tbody>
                <?php if ($results) : foreach ($results as $result) : ?>
                    <tr>
                        <td><?php echo esc_html($result->test_id); ?></td>
                        <td><?php echo esc_html($result->variant); ?></td>
                        <td><?php echo esc_html(number_format_i18n((int) $result->votes)); ?></td>
                        <td><?php echo esc_html($result->created_at); ?></td>
                    </tr>
                <?php endforeach; else : ?>
                    <tr><td colspan="4"><?php echo esc_html__('No A/B results received yet.', 'proseen-tryon'); ?></td></tr>
                <?php endif; ?>
                </tbody>
            </table>
        </div>
        <?php
    }
}
