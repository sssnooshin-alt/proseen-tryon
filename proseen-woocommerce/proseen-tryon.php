<?php
/**
 * Plugin Name: ProSeen Virtual Try-On for WooCommerce
 * Description: Adds ProSeen virtual try-on and A/B result reporting to WooCommerce.
 * Version: 1.0.0
 * Author: ProSeen
 * Text Domain: proseen-tryon
 * Requires at least: 5.8
 * Requires PHP: 7.4
 */

if (!defined('ABSPATH')) {
    exit;
}

define('ProSeen TryOn_VERSION', '1.0.0');
define('ProSeen TryOn_FILE', __FILE__);
define('ProSeen TryOn_DIR', plugin_dir_path(__FILE__));
define('ProSeen TryOn_URL', plugin_dir_url(__FILE__));

require_once ProSeen TryOn_DIR . 'includes/class-ProSeen TryOn-admin.php';
require_once ProSeen TryOn_DIR . 'includes/class-ProSeen TryOn-product.php';
require_once ProSeen TryOn_DIR . 'includes/class-ProSeen TryOn-ab.php';

/** Create the table used to store incoming A/B results. */
function ProSeen TryOn_activate_plugin() {
    global $wpdb;

    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $table_name = $wpdb->prefix . 'ProSeen TryOn_ab_results';
    $charset_collate = $wpdb->get_charset_collate();
    $sql = "CREATE TABLE {$table_name} (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        test_id varchar(191) NOT NULL,
        variant varchar(100) NOT NULL,
        votes bigint(20) unsigned NOT NULL DEFAULT 0,
        created_at datetime NOT NULL,
        PRIMARY KEY  (id),
        KEY test_id (test_id),
        KEY created_at (created_at)
    ) {$charset_collate};";

    dbDelta($sql);
}
register_activation_hook(__FILE__, 'ProSeen TryOn_activate_plugin');
register_deactivation_hook(__FILE__, 'ProSeen TryOn_deactivate_plugin');

/** Plugin deactivation cleanup hook (data is intentionally retained). */
function ProSeen TryOn_deactivate_plugin() {
    // Keep settings and reports so they are available if the plugin is reactivated.
}

/** Bootstrap the plugin components. */
function ProSeen TryOn_run_plugin() {
    new ProSeen TryOn_Admin();
    new ProSeen TryOn_Product();
    new ProSeen TryOn_AB();
}
add_action('plugins_loaded', 'ProSeen TryOn_run_plugin');
