<?php
/**
 * Plugin Name: CableMover Core
 * Plugin URI: https://cablemover.net
 * Description: Content model, ACF field groups, WPGraphQL catalog endpoints, and admin importer for the CableMover headless migration.
 * Version: 1.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: CableMover
 * Text Domain: cablemover-core
 *
 * @package CableMoverCore
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'CABLEMOVER_CORE_DIR' ) ) {
	define( 'CABLEMOVER_CORE_DIR', plugin_dir_path( __FILE__ ) );
}

if ( ! defined( 'CABLEMOVER_CORE_URL' ) ) {
	define( 'CABLEMOVER_CORE_URL', plugin_dir_url( __FILE__ ) );
}

require_once CABLEMOVER_CORE_DIR . 'includes/content-types.php';
require_once CABLEMOVER_CORE_DIR . 'includes/acf-groups.php';
require_once CABLEMOVER_CORE_DIR . 'includes/graphql.php';
require_once CABLEMOVER_CORE_DIR . 'includes/importer.php';

/**
 * Register post types on activation and flush rewrite rules.
 *
 * @return void
 */
function cm_activate() {
	if ( function_exists( 'cm_register_content_types' ) ) {
		cm_register_content_types();
	}
	flush_rewrite_rules();
}
register_activation_hook( __FILE__, 'cm_activate' );

/**
 * Flush rewrite rules on deactivation to clean up stale rules.
 *
 * @return void
 */
function cm_deactivate() {
	flush_rewrite_rules();
}
register_deactivation_hook( __FILE__, 'cm_deactivate' );
