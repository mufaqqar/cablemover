<?php
/**
 * Custom post types, taxonomies, and local ACF field group registration.
 *
 * Mirrors lib/wordpress/schema.ts (POST_TYPES, TAXONOMIES, ACF_GROUPS).
 *
 * @package CableMoverCore
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Return the list of CableMover custom post type slugs.
 *
 * @return string[]
 */
function cm_get_post_type_slugs() {
	return array(
		'cm_provider',
		'cm_plan',
		'cm_state',
		'cm_city',
		'cm_zip',
		'cm_coverage',
		'cm_affiliate',
		'cm_faq',
		'cm_price_history',
	);
}

/**
 * Return the post type definitions matching lib/wordpress/schema.ts.
 *
 * @return array[]
 */
function cm_get_post_type_definitions() {
	return array(
		'cm_provider' => array(
			'label'           => 'Providers',
			'singular'        => 'Provider',
			'plural'          => 'Providers',
			'graphql_single'  => 'CmProvider',
			'graphql_plural'  => 'CmProviders',
			'menu_icon'       => 'dashicons-building',
			'has_content'     => true,
			'has_excerpt'     => true,
		),
		'cm_plan' => array(
			'label'           => 'Plans',
			'singular'        => 'Plan',
			'plural'          => 'Plans',
			'graphql_single'  => 'CmPlan',
			'graphql_plural'  => 'CmPlans',
			'menu_icon'       => 'dashicons-tickets-alt',
			'has_content'     => true,
			'has_excerpt'     => false,
		),
		'cm_state' => array(
			'label'           => 'States',
			'singular'        => 'State',
			'plural'          => 'States',
			'graphql_single'  => 'CmState',
			'graphql_plural'  => 'CmStates',
			'menu_icon'       => 'dashicons-location-alt',
			'has_content'     => false,
			'has_excerpt'     => false,
		),
		'cm_city' => array(
			'label'           => 'Cities',
			'singular'        => 'City',
			'plural'          => 'Cities',
			'graphql_single'  => 'CmCity',
			'graphql_plural'  => 'CmCities',
			'menu_icon'       => 'dashicons-location',
			'has_content'     => false,
			'has_excerpt'     => false,
		),
		'cm_zip' => array(
			'label'           => 'ZIP Codes',
			'singular'        => 'ZIP Code',
			'plural'          => 'ZIP Codes',
			'graphql_single'  => 'CmZip',
			'graphql_plural'  => 'CmZips',
			'menu_icon'       => 'dashicons-email-alt',
			'has_content'     => false,
			'has_excerpt'     => false,
		),
		'cm_coverage' => array(
			'label'           => 'Provider Coverage',
			'singular'        => 'Coverage',
			'plural'          => 'Coverage',
			'graphql_single'  => 'CmCoverage',
			'graphql_plural'  => 'CmCoverages',
			'menu_icon'       => 'dashicons-map',
			'has_content'     => false,
			'has_excerpt'     => false,
		),
		'cm_affiliate' => array(
			'label'           => 'Affiliate Links',
			'singular'        => 'Affiliate Link',
			'plural'          => 'Affiliate Links',
			'graphql_single'  => 'CmAffiliate',
			'graphql_plural'  => 'CmAffiliates',
			'menu_icon'       => 'dashicons-external',
			'has_content'     => false,
			'has_excerpt'     => false,
		),
		'cm_faq' => array(
			'label'           => 'FAQs',
			'singular'        => 'FAQ',
			'plural'          => 'FAQs',
			'graphql_single'  => 'CmFaq',
			'graphql_plural'  => 'CmFaqs',
			'menu_icon'       => 'dashicons-format-chat',
			'has_content'     => true,
			'has_excerpt'     => false,
		),
		'cm_price_history' => array(
			'label'           => 'Price History',
			'singular'        => 'Price Snapshot',
			'plural'          => 'Price History',
			'graphql_single'  => 'CmPriceHistory',
			'graphql_plural'  => 'CmPriceHistories',
			'menu_icon'       => 'dashicons-chart-line',
			'has_content'     => false,
			'has_excerpt'     => false,
		),
	);
}

/**
 * Return the taxonomy definitions matching lib/wordpress/schema.ts.
 *
 * @return array[]
 */
function cm_get_taxonomy_definitions() {
	return array(
		'cm_service_category' => array(
			'label'          => 'Service Categories',
			'singular'       => 'Service Category',
			'plural'         => 'Service Categories',
			'graphql_single' => 'CmServiceCategory',
			'graphql_plural' => 'CmServiceCategories',
			'object_types'   => array( 'cm_provider', 'cm_plan', 'cm_affiliate', 'cm_faq' ),
		),
		'cm_technology' => array(
			'label'          => 'Internet Technologies',
			'singular'       => 'Internet Technology',
			'plural'         => 'Internet Technologies',
			'graphql_single' => 'CmTechnology',
			'graphql_plural' => 'CmTechnologies',
			'object_types'   => array( 'cm_provider', 'cm_plan' ),
		),
	);
}

/**
 * Register all CableMover custom post types and taxonomies.
 *
 * @return void
 */
function cm_register_content_types() {
	foreach ( cm_get_post_type_definitions() as $post_type => $def ) {
		$supports = array( 'title', 'custom-fields', 'page-attributes' );
		if ( ! empty( $def['has_content'] ) ) {
			$supports[] = 'editor';
		}
		if ( ! empty( $def['has_excerpt'] ) ) {
			$supports[] = 'excerpt';
		}

		register_post_type(
			$post_type,
			array(
				'labels' => array(
					'name'               => $def['label'],
					'singular_name'      => $def['singular'],
					'menu_name'          => $def['label'],
					'add_new'            => 'Add New',
					'add_new_item'       => 'Add New ' . $def['singular'],
					'edit_item'          => 'Edit ' . $def['singular'],
					'new_item'           => 'New ' . $def['singular'],
					'view_item'          => 'View ' . $def['singular'],
					'search_items'       => 'Search ' . $def['plural'],
					'not_found'          => 'No ' . strtolower( $def['plural'] ) . ' found',
					'not_found_in_trash' => 'No ' . strtolower( $def['plural'] ) . ' found in Trash',
					'all_items'          => 'All ' . $def['plural'],
				),
				'public'              => false,
				'show_ui'             => true,
				'show_in_menu'        => true,
				'show_in_rest'        => true,
				'exclude_from_search' => true,
				'publicly_queryable'  => false,
				'has_archive'         => false,
				'rewrite'             => false,
				'menu_icon'           => $def['menu_icon'],
				'supports'            => $supports,
				'show_in_graphql'     => true,
				'graphql_single_name' => $def['graphql_single'],
				'graphql_plural_name' => $def['graphql_plural'],
			)
		);
	}

	foreach ( cm_get_taxonomy_definitions() as $taxonomy => $def ) {
		register_taxonomy(
			$taxonomy,
			$def['object_types'],
			array(
				'labels' => array(
					'name'          => $def['label'],
					'singular_name' => $def['singular'],
					'menu_name'     => $def['label'],
					'search_items'  => 'Search ' . $def['plural'],
					'all_items'     => 'All ' . $def['plural'],
					'edit_item'     => 'Edit ' . $def['singular'],
					'update_item'   => 'Update ' . $def['singular'],
					'add_new_item'  => 'Add New ' . $def['singular'],
					'new_item_name' => 'New ' . $def['singular'] . ' Name',
				),
				'public'              => false,
				'show_ui'             => true,
				'show_in_rest'        => true,
				'hierarchical'        => false,
				'show_in_graphql'     => true,
				'graphql_single_name' => $def['graphql_single'],
				'graphql_plural_name' => $def['graphql_plural'],
			)
		);
	}
}
add_action( 'init', 'cm_register_content_types' );

/**
 * Register locally defined ACF field groups with GraphQL support.
 *
 * @return void
 */
function cm_register_acf_field_groups() {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	$groups = require CABLEMOVER_CORE_DIR . 'includes/acf-groups.php';
	if ( ! is_array( $groups ) ) {
		return;
	}

	foreach ( $groups as $group ) {
		if ( ! is_array( $group ) ) {
			continue;
		}

		$group['show_in_graphql'] = 1;

		if ( isset( $group['fields'] ) && is_array( $group['fields'] ) ) {
			foreach ( $group['fields'] as $index => $field ) {
				if ( ! is_array( $field ) ) {
					continue;
				}
				$field['show_in_graphql'] = 1;
				if ( isset( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
					foreach ( $field['sub_fields'] as $sub_index => $sub_field ) {
						if ( is_array( $sub_field ) ) {
							$field['sub_fields'][ $sub_index ]['show_in_graphql'] = 1;
						}
					}
				}
				$group['fields'][ $index ] = $field;
			}
		}

		acf_add_local_field_group( $group );
	}
}
add_action( 'acf/init', 'cm_register_acf_field_groups' );
