<?php
/**
 * WPGraphQL RootQuery fields for the CableMover catalog, articles, and health.
 *
 * Reads ACF values from the exact field keys declared in includes/acf-groups.php.
 * All postmeta and term relationships are loaded in chunked queries so resolving
 * the full catalog never triggers thousands of individual meta lookups.
 *
 * @package CableMoverCore
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Provider textarea fields that are stored as newline-separated lists.
 *
 * @return string[]
 */
function cm_provider_list_fields() {
	return array( 'serviceTypes', 'features', 'pros', 'cons', 'coverageStates' );
}

/**
 * Build a lookup of ACF field keys and types from the generated field groups.
 *
 * @return array{keys: array, types: array}
 */
function cm_acf_schema() {
	static $schema = null;
	if ( null !== $schema ) {
		return $schema;
	}

	$schema = array(
		'keys'  => array(),
		'names' => array(),
		'types' => array(),
	);

	$groups = require CABLEMOVER_CORE_DIR . 'includes/acf-groups.php';
	if ( is_array( $groups ) ) {
		foreach ( $groups as $group ) {
			if ( ! is_array( $group ) ) {
				continue;
			}
			$post_type = isset( $group['location'][0][0]['value'] )
				? (string) $group['location'][0][0]['value']
				: '';
			if ( '' === $post_type || empty( $group['fields'] ) || ! is_array( $group['fields'] ) ) {
				continue;
			}
			foreach ( $group['fields'] as $field ) {
				if ( ! is_array( $field ) || empty( $field['key'] ) || empty( $field['name'] ) ) {
					continue;
				}
				$schema['keys'][ $post_type ][ (string) $field['name'] ] = (string) $field['key'];
				$schema['names'][ (string) $field['key'] ]               = (string) $field['name'];
				$schema['types'][ (string) $field['key'] ]               = isset( $field['type'] ) ? (string) $field['type'] : '';
				if ( ! empty( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
					foreach ( $field['sub_fields'] as $sub ) {
						if ( is_array( $sub ) && ! empty( $sub['key'] ) ) {
							$schema['types'][ (string) $sub['key'] ] = isset( $sub['type'] ) ? (string) $sub['type'] : '';
						}
					}
				}
			}
		}
	}

	return $schema;
}

/**
 * Load all published CPT and article posts plus their postmeta and terms in bulk.
 *
 * @param bool $reset Force a rebuild of the in-request dataset.
 * @return array|null Null when resetting.
 */
function cm_get_dataset( $reset = false ) {
	static $dataset = null;
	if ( $reset ) {
		$dataset = null;
		return null;
	}
	if ( null !== $dataset ) {
		return $dataset;
	}

	$post_types = array_merge( cm_get_post_type_slugs(), array( 'post' ) );

	$query = new WP_Query(
		array(
			'post_type'           => $post_types,
			'post_status'         => 'publish',
			'posts_per_page'      => -1,
			'no_found_rows'       => true,
			'ignore_sticky_posts' => true,
			'orderby'             => 'ID',
			'order'               => 'ASC',
			'fields'              => 'all',
			'suppress_filters'    => true,
		)
	);

	$posts   = is_array( $query->posts ) ? $query->posts : array();
	$by_type = array_fill_keys( $post_types, array() );
	$ids     = array();

	foreach ( $posts as $post ) {
		if ( ! isset( $by_type[ $post->post_type ] ) ) {
			continue;
		}
		$by_type[ $post->post_type ][] = $post;
		$ids[]                         = (int) $post->ID;
	}

	$dataset = array(
		'posts'  => $posts,
		'by_type' => $by_type,
		'meta'   => cm_load_postmeta_map( $ids ),
		'terms'  => cm_load_terms_map( $ids ),
		'slugs'  => cm_load_slug_map( $post_types ),
	);

	return $dataset;
}

/**
 * Load postmeta for a list of post IDs in chunks of 500.
 *
 * @param int[] $ids Post IDs.
 * @return array<int, array<string, string>>
 */
function cm_load_postmeta_map( $ids ) {
	global $wpdb;

	$map    = array();
	$chunks = array_chunk( array_values( array_unique( array_map( 'intval', $ids ) ) ), 500 );
	if ( empty( $chunks ) ) {
		return $map;
	}

	foreach ( $chunks as $chunk ) {
		$placeholders = implode( ',', array_fill( 0, count( $chunk ), '%d' ) );
		$rows         = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT post_id, meta_key, meta_value FROM {$wpdb->postmeta} WHERE post_id IN ($placeholders)", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$chunk
			),
			ARRAY_A
		);
		if ( ! is_array( $rows ) ) {
			continue;
		}
		foreach ( $rows as $row ) {
			$post_id = (int) $row['post_id'];
			if ( ! isset( $map[ $post_id ] ) ) {
				$map[ $post_id ] = array();
			}
			$map[ $post_id ][ (string) $row['meta_key'] ] = $row['meta_value'];
		}
	}

	return $map;
}

/**
 * Load term assignments for a list of post IDs in chunks of 500.
 *
 * @param int[] $ids Post IDs.
 * @return array<int, array<string, array<int, array{name: string, slug: string}>>>
 */
function cm_load_terms_map( $ids ) {
	global $wpdb;

	$map    = array();
	$chunks = array_chunk( array_values( array_unique( array_map( 'intval', $ids ) ) ), 500 );
	if ( empty( $chunks ) ) {
		return $map;
	}

	foreach ( $chunks as $chunk ) {
		$placeholders = implode( ',', array_fill( 0, count( $chunk ), '%d' ) );
		$rows         = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT tr.object_id, tt.taxonomy, t.slug, t.name
				FROM {$wpdb->term_relationships} tr
				INNER JOIN {$wpdb->term_taxonomy} tt ON tr.term_taxonomy_id = tt.term_taxonomy_id
				INNER JOIN {$wpdb->terms} t ON tt.term_id = t.term_id
				WHERE tr.object_id IN ($placeholders)
				ORDER BY t.name ASC", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$chunk
			),
			ARRAY_A
		);
		if ( ! is_array( $rows ) ) {
			continue;
		}
		foreach ( $rows as $row ) {
			$post_id  = (int) $row['object_id'];
			$taxonomy = (string) $row['taxonomy'];
			if ( ! isset( $map[ $post_id ] ) ) {
				$map[ $post_id ] = array();
			}
			if ( ! isset( $map[ $post_id ][ $taxonomy ] ) ) {
				$map[ $post_id ][ $taxonomy ] = array();
			}
			$map[ $post_id ][ $taxonomy ][] = array(
				'name' => (string) $row['name'],
				'slug' => (string) $row['slug'],
			);
		}
	}

	return $map;
}

/**
 * Build an ID => slug lookup for all CableMover posts and articles (any status).
 *
 * @param string[] $post_types Post types to include.
 * @return array<int, string>
 */
function cm_load_slug_map( $post_types ) {
	global $wpdb;

	$map = array();
	if ( empty( $post_types ) ) {
		return $map;
	}

	$placeholders = implode( ',', array_fill( 0, count( $post_types ), '%s' ) );
	$rows         = $wpdb->get_results(
		$wpdb->prepare(
			"SELECT ID, post_name FROM {$wpdb->posts}
			WHERE post_type IN ($placeholders) AND post_status NOT IN ('trash', 'auto-draft')", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$post_types
		),
		ARRAY_A
	);

	if ( is_array( $rows ) ) {
		foreach ( $rows as $row ) {
			$map[ (int) $row['ID'] ] = (string) $row['post_name'];
		}
	}

	return $map;
}

/**
 * Read a raw meta value from the bulk meta map, falling back to get_post_meta().
 *
 * Prefers the exact ACF field key; if absent, accepts the ACF field name when
 * its "_<name>" reference points at this field key (ACF field-name storage).
 *
 * @param int    $post_id    Post ID.
 * @param string $field_key  ACF field key or meta key.
 * @param string $field_name Optional ACF field name for the storage fallback.
 * @return mixed
 */
function cm_get_raw_meta( $post_id, $field_key, $field_name = '' ) {
	$dataset = cm_get_dataset();
	$post_id = (int) $post_id;
	$map     = isset( $dataset['meta'][ $post_id ] ) ? $dataset['meta'][ $post_id ] : null;

	if ( '' === $field_name ) {
		$schema     = cm_acf_schema();
		$field_name = isset( $schema['names'][ $field_key ] ) ? $schema['names'][ $field_key ] : '';
	}

	if ( null !== $map ) {
		if ( array_key_exists( $field_key, $map ) ) {
			return $map[ $field_key ];
		}
		if ( '' !== $field_name && array_key_exists( $field_name, $map ) ) {
			$ref = isset( $map[ '_' . $field_name ] ) ? $map[ '_' . $field_name ] : null;
			if ( null === $ref || $ref === $field_key ) {
				return $map[ $field_name ];
			}
		}
	}

	$value = get_post_meta( $post_id, $field_key, true );
	if ( '' !== $value && null !== $value ) {
		return $value;
	}
	if ( '' !== $field_name ) {
		$ref = get_post_meta( $post_id, '_' . $field_name, true );
		if ( '' === $ref || $ref === $field_key ) {
			$named = get_post_meta( $post_id, $field_name, true );
			if ( '' !== $named && null !== $named ) {
				return $named;
			}
		}
	}

	return '';
}

/**
 * Return all meta key/value pairs for one post from the bulk map or get_post_meta().
 *
 * @param int $post_id Post ID.
 * @return array<string, string>
 */
function cm_get_meta_map_for_post( $post_id ) {
	$dataset = cm_get_dataset();
	$post_id = (int) $post_id;
	if ( isset( $dataset['meta'][ $post_id ] ) ) {
		return $dataset['meta'][ $post_id ];
	}

	$all = get_post_meta( $post_id );
	$map = array();
	if ( is_array( $all ) ) {
		foreach ( $all as $key => $values ) {
			$map[ (string) $key ] = is_array( $values ) && isset( $values[0] ) ? $values[0] : $values;
		}
	}
	return $map;
}

/**
 * Decode a scalar/serialized/JSON list value into a plain PHP array.
 *
 * @param mixed $value Raw value.
 * @return array
 */
function cm_decode_list( $value ) {
	if ( is_array( $value ) ) {
		return array_values( $value );
	}
	if ( ! is_string( $value ) ) {
		return array();
	}

	$value = trim( $value );
	if ( '' === $value ) {
		return array();
	}

	if ( '{' === $value[0] || '[' === $value[0] ) {
		$decoded = json_decode( $value, true );
		if ( is_array( $decoded ) ) {
			return array_values( $decoded );
		}
	}

	if ( is_serialized( $value ) ) {
		$decoded = maybe_unserialize( $value );
		if ( is_array( $decoded ) ) {
			return array_values( $decoded );
		}
	}

	if ( false !== strpos( $value, ',' ) ) {
		return array_values( array_filter( array_map( 'trim', explode( ',', $value ) ), 'strlen' ) );
	}

	return array( $value );
}

/**
 * Split a newline-separated textarea value into clean lines.
 *
 * @param mixed $value Raw value.
 * @return string[]
 */
function cm_split_lines( $value ) {
	if ( is_array( $value ) ) {
		return array_values( array_filter( array_map( 'trim', $value ), 'strlen' ) );
	}
	if ( ! is_string( $value ) || '' === trim( $value ) ) {
		return array();
	}
	$value = str_replace( array( "\r\n", "\r" ), "\n", $value );
	return array_values( array_filter( array_map( 'trim', explode( "\n", $value ) ), 'strlen' ) );
}

/**
 * Resolve relationship meta (post IDs or slugs) into target post slugs.
 *
 * @param int    $post_id    Source post ID.
 * @param string $field_key  ACF relationship field key.
 * @param string $camel_name Camel-case field name used for the _cm_relation_* fallback.
 * @return string|string[]|null Single slug for one target, array for multiple, null if none.
 */
function cm_resolve_relation_value( $post_id, $field_key, $camel_name = '' ) {
	$dataset   = cm_get_dataset();
	$id_to_slug = $dataset['slugs'];
	$raw       = cm_decode_list( cm_get_raw_meta( $post_id, $field_key, $camel_name ) );
	$slugs     = array();

	foreach ( $raw as $item ) {
		if ( is_object( $item ) && isset( $item->ID ) ) {
			$item = $item->ID;
		} elseif ( is_array( $item ) && isset( $item['ID'] ) ) {
			$item = $item['ID'];
		}
		if ( ! is_scalar( $item ) ) {
			continue;
		}
		$item = trim( (string) $item );
		if ( '' === $item ) {
			continue;
		}
		if ( ctype_digit( $item ) ) {
			$target_id = (int) $item;
			if ( isset( $id_to_slug[ $target_id ] ) ) {
				$slugs[] = $id_to_slug[ $target_id ];
			}
		} else {
			$slugs[] = sanitize_title( $item );
		}
	}

	if ( empty( $slugs ) && '' !== $camel_name ) {
		$fallback = cm_get_raw_meta( $post_id, '_cm_relation_' . $camel_name );
		foreach ( cm_decode_list( $fallback ) as $slug ) {
			if ( is_scalar( $slug ) ) {
				$slug = sanitize_title( (string) $slug );
				if ( '' !== $slug ) {
					$slugs[] = $slug;
				}
			}
		}
	}

	$slugs = array_values( array_unique( $slugs ) );
	if ( 1 === count( $slugs ) ) {
		return $slugs[0];
	}

	return empty( $slugs ) ? null : $slugs;
}

/**
 * Read the plan features repeater from ACF row meta keys.
 *
 * Supports both field-key addressing (field_cm_plan_features_0_field_cm_plan_features_label)
 * and field-name addressing (features_0_label) used by ACF when field groups are loaded.
 *
 * @param int    $post_id    Post ID.
 * @param string $field_key  Repeater field key.
 * @param string $field_name Optional repeater field name.
 * @return array<int, array{label: string, value: string}>
 */
function cm_read_features_repeater( $post_id, $field_key, $field_name = '' ) {
	$map     = cm_get_meta_map_for_post( $post_id );
	$prefixes = array_values( array_unique( array_filter( array( (string) $field_key, (string) $field_name ) ) ) );
	$raw     = '';
	foreach ( $prefixes as $prefix ) {
		if ( isset( $map[ $prefix ] ) ) {
			$raw = $map[ $prefix ];
			break;
		}
	}

	$label_suffixes = array( 'field_cm_plan_features_label', 'label' );
	$value_suffixes = array( 'field_cm_plan_features_value', 'value' );

	$patterns = array();
	foreach ( $prefixes as $prefix ) {
		$quoted        = preg_quote( $prefix, '/' );
		$patterns[]    = '/^' . $quoted . '_(\d+)_(?:field_cm_plan_features_label|label)$/';
		$patterns[]    = '/^' . $quoted . '_(\d+)_(?:field_cm_plan_features_value|value)$/';
	}

	$indexes = array();
	if ( is_numeric( $raw ) ) {
		for ( $i = 0; $i < (int) $raw; $i++ ) {
			$indexes[ $i ] = $i;
		}
	}
	foreach ( array_keys( $map ) as $key ) {
		foreach ( $patterns as $pattern ) {
			if ( preg_match( $pattern, $key, $match ) ) {
				$indexes[ (int) $match[1] ] = (int) $match[1];
				break;
			}
		}
	}
	ksort( $indexes );

	$rows = array();
	foreach ( $indexes as $index ) {
		$label = '';
		$value = '';
		foreach ( $prefixes as $prefix ) {
			$row_prefix = $prefix . '_' . $index . '_';
			foreach ( $label_suffixes as $suffix ) {
				if ( isset( $map[ $row_prefix . $suffix ] ) && '' !== (string) $map[ $row_prefix . $suffix ] ) {
					$label = (string) $map[ $row_prefix . $suffix ];
					break;
				}
			}
			foreach ( $value_suffixes as $suffix ) {
				if ( isset( $map[ $row_prefix . $suffix ] ) && '' !== (string) $map[ $row_prefix . $suffix ] ) {
					$value = (string) $map[ $row_prefix . $suffix ];
					break;
				}
			}
			if ( '' !== $label && '' !== $value ) {
				break;
			}
		}
		if ( '' !== $label || '' !== $value ) {
			$rows[] = array(
				'label' => $label,
				'value' => $value,
			);
		}
	}

	if ( empty( $rows ) ) {
		foreach ( cm_decode_list( $raw ) as $row ) {
			if ( ! is_array( $row ) ) {
				continue;
			}
			$label = '';
			$value = '';
			foreach ( $row as $key => $cell ) {
				if ( ! is_string( $key ) ) {
					continue;
				}
				if ( 'label' === substr( $key, -5 ) ) {
					$label = is_scalar( $cell ) ? (string) $cell : '';
				} elseif ( 'value' === substr( $key, -5 ) ) {
					$value = is_scalar( $cell ) ? (string) $cell : '';
				}
			}
			$rows[] = array(
				'label' => $label,
				'value' => $value,
			);
		}
	}

	return $rows;
}

/**
 * Read and type-cast an ACF field value by its exact field key.
 *
 * @param int    $post_id    Post ID.
 * @param string $field_key  ACF field key (e.g. field_cm_provider_is_active).
 * @param string $camel_name Camel-case field name (e.g. isActive).
 * @return mixed
 */
function cm_get_field_value( $post_id, $field_key, $camel_name = '' ) {
	$schema = cm_acf_schema();
	$type   = isset( $schema['types'][ $field_key ] ) ? $schema['types'][ $field_key ] : '';

	if ( 'field_cm_plan_features' === $field_key || 'repeater' === $type ) {
		return cm_read_features_repeater( $post_id, $field_key, $camel_name );
	}

	if ( 'relationship' === $type ) {
		return cm_resolve_relation_value( $post_id, $field_key, $camel_name );
	}

	$raw = cm_get_raw_meta( $post_id, $field_key, $camel_name );

	if ( 'true_false' === $type ) {
		return in_array( (string) $raw, array( '1', 'true', 'on', 'yes' ), true );
	}

	if ( 'number' === $type ) {
		if ( null === $raw || '' === $raw || ! is_numeric( $raw ) ) {
			return null;
		}
		return false === strpbrk( (string) $raw, '.eE' ) ? (int) $raw : (float) $raw;
	}

	if ( in_array( $camel_name, cm_provider_list_fields(), true ) && 'textarea' === $type ) {
		return cm_split_lines( $raw );
	}

	return $raw;
}

/**
 * Read one ACF field for a known post type by camel-case field name.
 *
 * @param int    $post_id    Post ID.
 * @param string $post_type  Post type.
 * @param string $camel_name Camel-case ACF field name.
 * @return mixed
 */
function cm_get_post_field( $post_id, $post_type, $camel_name ) {
	$schema = cm_acf_schema();
	if ( ! isset( $schema['keys'][ $post_type ][ $camel_name ] ) ) {
		return null;
	}
	$key = $schema['keys'][ $post_type ][ $camel_name ];
	return cm_get_field_value( $post_id, $key, $camel_name );
}

/**
 * Read a relationship field as an array of target slugs.
 *
 * @param int    $post_id    Post ID.
 * @param string $post_type  Source post type.
 * @param string $camel_name Relationship field name.
 * @return string[]
 */
function cm_get_post_relations( $post_id, $post_type, $camel_name ) {
	$value = cm_get_post_field( $post_id, $post_type, $camel_name );
	if ( is_array( $value ) ) {
		return array_values( array_filter( $value, 'is_string' ) );
	}
	if ( is_string( $value ) && '' !== $value ) {
		return array( $value );
	}
	return array();
}

/**
 * Return the first related target slug (or empty string).
 *
 * @param int    $post_id    Post ID.
 * @param string $post_type  Source post type.
 * @param string $camel_name Relationship field name.
 * @return string
 */
function cm_get_post_relation_first( $post_id, $post_type, $camel_name ) {
	$slugs = cm_get_post_relations( $post_id, $post_type, $camel_name );
	return isset( $slugs[0] ) ? $slugs[0] : '';
}

/**
 * Return cached term objects ({name, slug}) for a post and taxonomy.
 *
 * @param int    $post_id  Post ID.
 * @param string $taxonomy Taxonomy name.
 * @return array<int, array{name: string, slug: string}>
 */
function cm_get_terms( $post_id, $taxonomy ) {
	$dataset = cm_get_dataset();
	$post_id = (int) $post_id;
	if ( isset( $dataset['terms'][ $post_id ][ $taxonomy ] ) ) {
		return $dataset['terms'][ $post_id ][ $taxonomy ];
	}
	return array();
}

/**
 * Map every ACF field of a post to its camel-case key and typed value.
 *
 * @param int    $post_id   Post ID.
 * @param string $post_type Post type.
 * @return array
 */
function cm_map_post_fields( $post_id, $post_type ) {
	$schema = cm_acf_schema();
	$out    = array();
	if ( empty( $schema['keys'][ $post_type ] ) ) {
		return $out;
	}

	foreach ( $schema['keys'][ $post_type ] as $name => $key ) {
		$out[ $name ] = cm_get_field_value( $post_id, $key, $name );
	}

	return $out;
}

/**
 * Map a published cm_plan post for the catalog.
 *
 * @param WP_Post $post Plan post.
 * @return array
 */
function cm_map_plan( $post ) {
	$out                       = cm_map_post_fields( $post->ID, 'cm_plan' );
	$out['id']                 = (int) $post->ID;
	$out['slug']               = $post->post_name;
	$out['name']               = $post->post_title;
	$out['content']            = $post->post_content;
	$out['sortOrder']          = (int) $post->menu_order;
	$out['features']           = is_array( $out['features'] ) ? $out['features'] : array();
	$out['categories']         = array_values( array_unique( array_column( cm_get_terms( $post->ID, 'cm_service_category' ), 'slug' ) ) );
	$out['internetTechnologies'] = array_values( array_unique( array_column( cm_get_terms( $post->ID, 'cm_technology' ), 'slug' ) ) );
	return $out;
}

/**
 * Map a published cm_affiliate post for the catalog.
 *
 * @param WP_Post $post Affiliate post.
 * @return array
 */
function cm_map_affiliate( $post ) {
	$out               = cm_map_post_fields( $post->ID, 'cm_affiliate' );
	$out['id']         = (int) $post->ID;
	$out['slug']       = $post->post_name;
	$out['name']       = $post->post_title;
	$out['categories'] = array_values( array_unique( array_column( cm_get_terms( $post->ID, 'cm_service_category' ), 'slug' ) ) );
	return $out;
}

/**
 * Map a published cm_faq post for the catalog.
 *
 * @param WP_Post $post FAQ post.
 * @return array
 */
function cm_map_faq( $post ) {
	$out                 = cm_map_post_fields( $post->ID, 'cm_faq' );
	$out['id']           = (int) $post->ID;
	$out['slug']         = $post->post_name;
	$out['sortOrder']    = (int) $post->menu_order;
	$out['providerSlug'] = cm_get_post_relation_first( $post->ID, 'cm_faq', 'provider' );
	$out['categories']   = array_values( array_unique( array_column( cm_get_terms( $post->ID, 'cm_service_category' ), 'slug' ) ) );
	return $out;
}

/**
 * Build the normalized catalog payload.
 *
 * @return array{providers: array, states: array, faqs: array}
 */
function cm_build_catalog() {
	$dataset = cm_get_dataset();
	$by_type = $dataset['by_type'];

	// Index nested collections by their parent slug.
	$plans_by_provider     = array();
	$affiliates_by_provider = array();
	$faqs_by_provider      = array();
	$coverage_by_provider  = array();
	$cities_by_state       = array();
	$zip_codes_by_city     = array();

	foreach ( $by_type['cm_plan'] as $post ) {
		$provider = cm_get_post_relation_first( $post->ID, 'cm_plan', 'provider' );
		if ( '' !== $provider ) {
			$plans_by_provider[ $provider ][] = $post;
		}
	}
	foreach ( $by_type['cm_affiliate'] as $post ) {
		$provider = cm_get_post_relation_first( $post->ID, 'cm_affiliate', 'provider' );
		if ( '' !== $provider ) {
			$affiliates_by_provider[ $provider ][] = $post;
		}
	}
	foreach ( $by_type['cm_faq'] as $post ) {
		$provider = cm_get_post_relation_first( $post->ID, 'cm_faq', 'provider' );
		if ( '' !== $provider ) {
			$faqs_by_provider[ $provider ][] = $post;
		}
	}

	$state_by_slug = array();
	foreach ( $by_type['cm_state'] as $post ) {
		$state_by_slug[ $post->post_name ] = $post;
	}
	foreach ( $by_type['cm_coverage'] as $post ) {
		$provider = cm_get_post_relation_first( $post->ID, 'cm_coverage', 'provider' );
		$state    = cm_get_post_relation_first( $post->ID, 'cm_coverage', 'state' );
		if ( '' === $provider || '' === $state ) {
			continue;
		}
		$code = '';
		if ( isset( $state_by_slug[ $state ] ) ) {
			$code = (string) cm_get_post_field( $state_by_slug[ $state ]->ID, 'cm_state', 'code' );
		}
		$coverage_by_provider[ $provider ][] = '' !== $code ? strtoupper( $code ) : strtoupper( $state );
	}

	foreach ( $by_type['cm_city'] as $post ) {
		$state = cm_get_post_relation_first( $post->ID, 'cm_city', 'state' );
		if ( '' !== $state ) {
			$cities_by_state[ $state ][] = $post;
		}
	}
	foreach ( $by_type['cm_zip'] as $post ) {
		$city = cm_get_post_relation_first( $post->ID, 'cm_zip', 'city' );
		if ( '' !== $city ) {
			$zip_codes_by_city[ $city ][] = $post;
		}
	}

	// Deterministic nested ordering.
	foreach ( $plans_by_provider as &$list ) {
		usort(
			$list,
			function ( $a, $b ) {
				$order = (int) $a->menu_order - (int) $b->menu_order;
				return 0 !== $order ? $order : strcasecmp( $a->post_title, $b->post_title );
			}
		);
	}
	unset( $list );
	foreach ( $faqs_by_provider as &$list ) {
		usort(
			$list,
			function ( $a, $b ) {
				$order = (int) $a->menu_order - (int) $b->menu_order;
				return 0 !== $order ? $order : strcasecmp( $a->post_title, $b->post_title );
			}
		);
	}
	unset( $list );
	foreach ( $cities_by_state as &$list ) {
		usort(
			$list,
			function ( $a, $b ) {
				return strcasecmp( $a->post_title, $b->post_title );
			}
		);
	}
	unset( $list );
	foreach ( $zip_codes_by_city as &$list ) {
		usort(
			$list,
			function ( $a, $b ) {
				$code_a = (string) cm_get_post_field( $a->ID, 'cm_zip', 'code' );
				$code_b = (string) cm_get_post_field( $b->ID, 'cm_zip', 'code' );
				return strcmp( '' !== $code_a ? $code_a : $a->post_title, '' !== $code_b ? $code_b : $b->post_title );
			}
		);
	}
	unset( $list );

	// Providers.
	$providers = array();
	foreach ( $by_type['cm_provider'] as $post ) {
		$slug   = $post->post_name;
		$fields = cm_map_post_fields( $post->ID, 'cm_provider' );

		$category_slugs = array_values( array_unique( array_column( cm_get_terms( $post->ID, 'cm_service_category' ), 'slug' ) ) );
		$existing_categories = isset( $fields['categories'] ) && is_array( $fields['categories'] ) ? $fields['categories'] : array();
		$fields['categories']           = array_values( array_unique( array_merge( $existing_categories, $category_slugs ) ) );
		$fields['internetTechnologies'] = array_values( array_unique( array_column( cm_get_terms( $post->ID, 'cm_technology' ), 'slug' ) ) );

		$textarea_coverage    = isset( $fields['coverageStates'] ) && is_array( $fields['coverageStates'] ) ? $fields['coverageStates'] : cm_split_lines( isset( $fields['coverageStates'] ) ? $fields['coverageStates'] : '' );
		$relation_coverage    = isset( $coverage_by_provider[ $slug ] ) ? $coverage_by_provider[ $slug ] : array();
		$fields['coverageStates'] = array_values( array_unique( array_merge( $textarea_coverage, $relation_coverage ) ) );

		$fields['slug'] = $slug;
		$fields['name'] = $post->post_title;

		$fields['plans'] = array();
		foreach ( isset( $plans_by_provider[ $slug ] ) ? $plans_by_provider[ $slug ] : array() as $plan_post ) {
			$fields['plans'][] = cm_map_plan( $plan_post );
		}

		$fields['affiliateLinks'] = array();
		foreach ( isset( $affiliates_by_provider[ $slug ] ) ? $affiliates_by_provider[ $slug ] : array() as $affiliate_post ) {
			$fields['affiliateLinks'][] = cm_map_affiliate( $affiliate_post );
		}

		$fields['faqs'] = array();
		foreach ( isset( $faqs_by_provider[ $slug ] ) ? $faqs_by_provider[ $slug ] : array() as $faq_post ) {
			$fields['faqs'][] = cm_map_faq( $faq_post );
		}

		$providers[] = $fields;
	}

	// States -> cities -> ZIP codes.
	$states = array();
	foreach ( $by_type['cm_state'] as $post ) {
		$state  = cm_map_post_fields( $post->ID, 'cm_state' );
		$state['slug'] = $post->post_name;
		$state['name'] = $post->post_title;
		$state['cities'] = array();

		foreach ( isset( $cities_by_state[ $post->post_name ] ) ? $cities_by_state[ $post->post_name ] : array() as $city_post ) {
			$city  = cm_map_post_fields( $city_post->ID, 'cm_city' );
			$city['slug'] = $city_post->post_name;
			$city['name'] = $city_post->post_title;
			$city['zipCodes'] = array();

			foreach ( isset( $zip_codes_by_city[ $city_post->post_name ] ) ? $zip_codes_by_city[ $city_post->post_name ] : array() as $zip_post ) {
				$zip = cm_map_post_fields( $zip_post->ID, 'cm_zip' );
				$zip['slug'] = $zip_post->post_name;
				$zip['name'] = $zip_post->post_title;
				if ( empty( $zip['code'] ) ) {
					$zip['code'] = $zip_post->post_name;
				}
				$city['zipCodes'][] = $zip;
			}

			$state['cities'][] = $city;
		}

		$states[] = $state;
	}

	// Global FAQ list.
	$faqs = array();
	foreach ( $by_type['cm_faq'] as $post ) {
		$faqs[] = cm_map_faq( $post );
	}
	usort(
		$faqs,
		function ( $a, $b ) {
			$order = (int) $a['sortOrder'] - (int) $b['sortOrder'];
			return 0 !== $order ? $order : strcasecmp( (string) $a['question'], (string) $b['question'] );
		}
	);

	return array(
		'providers' => $providers,
		'states'    => $states,
		'faqs'      => $faqs,
	);
}

/**
 * Format a WordPress date string as ISO 8601.
 *
 * @param string $value Date value.
 * @return string
 */
function cm_iso_date( $value ) {
	$value = (string) $value;
	if ( '' === $value || '0000-00-00 00:00:00' === $value ) {
		return gmdate( 'c' );
	}
	if ( function_exists( 'mysql_to_rfc3339' ) ) {
		$iso = mysql_to_rfc3339( $value );
		if ( ! empty( $iso ) ) {
			return $iso;
		}
	}
	$timestamp = strtotime( $value );
	return false !== $timestamp ? gmdate( 'c', $timestamp ) : $value;
}

/**
 * Read Yoast SEO title/description for one post from the bulk postmeta map.
 *
 * `_yoast_head_json` is Yoast's rendered head payload, so its title and
 * description already have replacement variables resolved. Falls back to the
 * raw Yoast postmeta keys when the JSON head is unavailable.
 *
 * @param int $post_id Post ID.
 * @return array{title: string, metaDesc: string, ogTitle: string, ogDescription: string, canonical: string}
 */
function cm_get_yoast_seo( $post_id ) {
	$meta   = cm_get_meta_map_for_post( $post_id );
	$seo    = array(
		'title'         => '',
		'metaDesc'      => '',
		'ogTitle'       => '',
		'ogDescription' => '',
		'canonical'     => '',
	);
	$head_raw = isset( $meta['_yoast_head_json'] ) ? $meta['_yoast_head_json'] : '';

	if ( is_string( $head_raw ) && '' !== trim( $head_raw ) ) {
		$head = json_decode( $head_raw, true );
		if ( is_array( $head ) ) {
			$seo['title']         = isset( $head['title'] ) && is_string( $head['title'] ) ? trim( $head['title'] ) : '';
			$seo['metaDesc']      = isset( $head['description'] ) && is_string( $head['description'] ) ? trim( $head['description'] ) : '';
			$seo['ogTitle']       = isset( $head['og_title'] ) && is_string( $head['og_title'] ) ? trim( $head['og_title'] ) : '';
			$seo['ogDescription'] = isset( $head['og_description'] ) && is_string( $head['og_description'] ) ? trim( $head['og_description'] ) : '';
			$seo['canonical']     = isset( $head['canonical'] ) && is_string( $head['canonical'] ) ? trim( $head['canonical'] ) : '';
		}
	}

	if ( '' === $seo['title'] && isset( $meta['_yoast_wpseo_title'] ) && is_string( $meta['_yoast_wpseo_title'] ) ) {
		$seo['title'] = trim( $meta['_yoast_wpseo_title'] );
	}
	if ( '' === $seo['metaDesc'] && isset( $meta['_yoast_wpseo_metadesc'] ) && is_string( $meta['_yoast_wpseo_metadesc'] ) ) {
		$seo['metaDesc'] = trim( $meta['_yoast_wpseo_metadesc'] );
	}

	return $seo;
}

/**
 * Build the normalized articles payload.
 *
 * @return array
 */
function cm_build_articles() {
	$dataset  = cm_get_dataset();
	$articles = array();

	foreach ( $dataset['by_type']['post'] as $post ) {
		$headings = cm_get_post_field( $post->ID, 'post', 'headingsJson' );
		$decoded  = array();
		if ( is_string( $headings ) && '' !== trim( $headings ) ) {
			$json = json_decode( $headings, true );
			if ( is_array( $json ) ) {
				$decoded = $json;
			}
		} elseif ( is_array( $headings ) ) {
			$decoded = $headings;
		}

		$categories = cm_get_terms( $post->ID, 'category' );
		$primary    = isset( $categories[0] ) ? $categories[0] : array(
			'name' => '',
			'slug' => '',
		);

		$articles[] = array(
			'id'          => (int) $post->ID,
			'slug'        => $post->post_name,
			'title'       => $post->post_title,
			'excerpt'     => $post->post_excerpt,
			'content'     => $post->post_content,
			'date'        => cm_iso_date( $post->post_date ),
			'modified'    => cm_iso_date( $post->post_modified ),
			'category'    => $primary,
			'categories'  => $categories,
			'headings'    => $decoded,
			'wordCount'   => cm_get_post_field( $post->ID, 'post', 'wordCount' ),
			'readingTime' => cm_get_post_field( $post->ID, 'post', 'readingTime' ),
			'image'       => cm_get_post_field( $post->ID, 'post', 'articleImage' ),
			'sourceUrl'   => cm_get_post_field( $post->ID, 'post', 'sourceUrl' ),
			'seo'         => cm_get_yoast_seo( $post->ID ),
		);
	}

	usort(
		$articles,
		function ( $a, $b ) {
			return strcmp( $b['date'], $a['date'] );
		}
	);

	return $articles;
}

/**
 * Delete cached GraphQL responses and the in-request dataset.
 *
 * @return void
 */
function cm_clear_cache() {
	delete_transient( 'cm_catalog_v1' );
	delete_transient( 'cm_articles_v1' );
	cm_get_dataset( true );
}
add_action( 'save_post', 'cm_clear_cache' );
add_action( 'deleted_post', 'cm_clear_cache' );

/**
 * Resolve the cmCatalog RootQuery field.
 *
 * @return string JSON string.
 */
function cm_resolve_catalog() {
	$cached = get_transient( 'cm_catalog_v1' );
	if ( false !== $cached && is_string( $cached ) ) {
		return $cached;
	}

	$json = wp_json_encode( cm_build_catalog() );
	if ( false === $json ) {
		$json = '{"providers":[],"states":[],"faqs":[]}';
	} else {
		set_transient( 'cm_catalog_v1', $json, 6 * HOUR_IN_SECONDS );
	}

	return $json;
}

/**
 * Resolve the cmArticles RootQuery field.
 *
 * @return string JSON string.
 */
function cm_resolve_articles() {
	$cached = get_transient( 'cm_articles_v1' );
	if ( false !== $cached && is_string( $cached ) ) {
		return $cached;
	}

	$json = wp_json_encode( cm_build_articles() );
	if ( false === $json ) {
		$json = '[]';
	} else {
		set_transient( 'cm_articles_v1', $json, 6 * HOUR_IN_SECONDS );
	}

	return $json;
}

/**
 * Resolve the cmHealth RootQuery field.
 *
 * @return string JSON string.
 */
function cm_resolve_health() {
	$counts = array();
	foreach ( cm_get_post_type_slugs() as $post_type ) {
		$stats = wp_count_posts( $post_type );
		$total = 0;
		if ( is_object( $stats ) ) {
			foreach ( get_object_vars( $stats ) as $status => $count ) {
				$total += (int) $count;
			}
		}
		$counts[ $post_type ] = array(
			'published' => is_object( $stats ) && isset( $stats->publish ) ? (int) $stats->publish : 0,
			'total'     => $total,
		);
	}

	$post_stats = wp_count_posts( 'post' );

	return wp_json_encode(
		array(
			'status'          => 'ok',
			'plugin'          => 'cablemover-core',
			'version'         => '1.0.0',
			'wpgraphqlActive' => class_exists( 'WPGraphQL' ),
			'acfActive'       => function_exists( 'acf_add_local_field_group' ),
			'postCounts'      => $counts,
			'articleCount'    => is_object( $post_stats ) && isset( $post_stats->publish ) ? (int) $post_stats->publish : 0,
			'cache'           => array(
				'cm_catalog_v1'  => false !== get_transient( 'cm_catalog_v1' ),
				'cm_articles_v1' => false !== get_transient( 'cm_articles_v1' ),
			),
			'generatedAt'     => gmdate( 'c' ),
		)
	);
}

/**
 * Register RootQuery fields with WPGraphQL.
 *
 * @return void
 */
function cm_register_graphql_fields() {
	if ( ! function_exists( 'register_graphql_field' ) ) {
		return;
	}

	register_graphql_field(
		'RootQuery',
		'cmCatalog',
		array(
			'type'        => 'String',
			'description' => __( 'Full normalized CableMover catalog (providers, states, cities, ZIP codes, FAQs) as JSON.', 'cablemover-core' ),
			'resolve'     => 'cm_resolve_catalog',
		)
	);

	register_graphql_field(
		'RootQuery',
		'cmArticles',
		array(
			'type'        => 'String',
			'description' => __( 'Published CableMover articles as JSON.', 'cablemover-core' ),
			'resolve'     => 'cm_resolve_articles',
		)
	);

	register_graphql_field(
		'RootQuery',
		'cmHealth',
		array(
			'type'        => 'String',
			'description' => __( 'CableMover WordPress content counts and plugin status as JSON.', 'cablemover-core' ),
			'resolve'     => 'cm_resolve_health',
		)
	);
}
add_action( 'graphql_register_types', 'cm_register_graphql_fields' );
