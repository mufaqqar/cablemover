<?php
/**
 * Admin importer for export/cablemover-data.json.
 *
 * Provides batched AJAX imports (25 posts per request), a status page, and a
 * `wp cm import` WP-CLI command.
 *
 * @package CableMoverCore
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Absolute path of the prepared import JSON file.
 *
 * @return string
 */
function cm_import_file_path() {
	return trailingslashit( WP_CONTENT_DIR ) . 'uploads/cablemover-import.json';
}

/**
 * Default relative source path mentioned in the UI.
 *
 * @return string
 */
function cm_import_default_source_path() {
	return 'wp-content/cablemover-data.json';
}

/**
 * Return the persisted import progress.
 *
 * @return array
 */
function cm_import_progress() {
	$progress = get_option( 'cm_import_progress', array() );
	if ( ! is_array( $progress ) ) {
		return array(
			'phase'  => 'posts',
			'offset' => 0,
			'done'   => false,
			'total'  => 0,
		);
	}
	return wp_parse_args(
		$progress,
		array(
			'phase'  => 'posts',
			'offset' => 0,
			'done'   => false,
			'total'  => 0,
		)
	);
}

/**
 * Persist import progress.
 *
 * @param array $progress Progress fields.
 * @return void
 */
function cm_save_import_progress( $progress ) {
	update_option(
		'cm_import_progress',
		array(
			'phase'     => isset( $progress['phase'] ) ? (string) $progress['phase'] : 'posts',
			'offset'    => isset( $progress['offset'] ) ? (int) $progress['offset'] : 0,
			'done'      => ! empty( $progress['done'] ),
			'total'     => isset( $progress['total'] ) ? (int) $progress['total'] : 0,
			'updatedAt' => time(),
		),
		false
	);
}

/**
 * Register the top-level CableMover menu and its subpages.
 *
 * @return void
 */
function cm_register_admin_menu() {
	add_menu_page(
		'CableMover',
		'CableMover',
		'manage_options',
		'cablemover',
		'cm_render_status_page',
		'dashicons-cloud-upload',
		80
	);
	add_submenu_page(
		'cablemover',
		'Import Data',
		'Import Data',
		'manage_options',
		'cablemover-import',
		'cm_render_import_page'
	);
	add_submenu_page(
		'cablemover',
		'Status',
		'Status',
		'manage_options',
		'cablemover-status',
		'cm_render_status_page'
	);
}
add_action( 'admin_menu', 'cm_register_admin_menu' );

/**
 * Handle upload of a JSON file or copying from a path in wp-content.
 *
 * @return void
 */
function cm_handle_import_upload() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to import CableMover data.', 'cablemover-core' ) );
	}
	check_admin_referer( 'cm_upload_nonce' );

	$redirect = admin_url( 'admin.php?page=cablemover-import' );
	$target   = cm_import_file_path();
	$notice   = array(
		'type'    => 'error',
		'message' => __( 'No JSON file or valid path was provided.', 'cablemover-core' ),
	);

	if ( ! empty( $_FILES['cm_import_file'] ) && is_array( $_FILES['cm_import_file'] ) && ! empty( $_FILES['cm_import_file']['tmp_name'] ) ) {
		$file     = $_FILES['cm_import_file']; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.MissingUnslash
		$filename = isset( $file['name'] ) ? sanitize_file_name( wp_unslash( $file['name'] ) ) : '';
		$error    = isset( $file['error'] ) ? (int) $file['error'] : UPLOAD_ERR_NO_FILE;

		if ( UPLOAD_ERR_OK !== $error ) {
			$notice['message'] = sprintf( __( 'File upload failed with error code %d.', 'cablemover-core' ), $error );
		} elseif ( 'json' !== strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) ) ) {
			$notice['message'] = __( 'Please upload a .json file.', 'cablemover-core' );
		} elseif ( ! is_uploaded_file( $file['tmp_name'] ) ) {
			$notice['message'] = __( 'Invalid uploaded file.', 'cablemover-core' );
		} else {
			wp_mkdir_p( dirname( $target ) );
			if ( move_uploaded_file( $file['tmp_name'], $target ) ) {
				$notice = array(
					'type'    => 'success',
					'message' => __( 'Import JSON uploaded successfully.', 'cablemover-core' ),
				);
			} else {
				$notice['message'] = __( 'Could not write the uploaded file to wp-content/uploads.', 'cablemover-core' );
			}
		}
	} else {
		$raw_path = isset( $_POST['cm_import_path'] ) ? sanitize_text_field( wp_unslash( $_POST['cm_import_path'] ) ) : '';
		if ( '' !== $raw_path ) {
			$content_dir = wp_normalize_path( trailingslashit( WP_CONTENT_DIR ) );
			$source      = wp_normalize_path( 0 === strpos( $raw_path, '/' ) || preg_match( '/^[A-Za-z]:[\\\\\/]/', $raw_path ) ? $raw_path : $content_dir . ltrim( $raw_path, '/\\' ) );
			$real_source = realpath( $source );
			$real_base   = realpath( $content_dir );

			if ( false === $real_source || ! is_file( $real_source ) || ! is_readable( $real_source ) ) {
				$notice['message'] = __( 'The specified JSON file does not exist or is not readable.', 'cablemover-core' );
			} elseif ( 'json' !== strtolower( pathinfo( $real_source, PATHINFO_EXTENSION ) ) ) {
				$notice['message'] = __( 'The specified file must be a .json file.', 'cablemover-core' );
			} elseif ( false === $real_base || 0 !== strpos( wp_normalize_path( $real_source ), wp_normalize_path( $real_base ) ) ) {
				$notice['message'] = __( 'The path must be inside wp-content.', 'cablemover-core' );
			} else {
				wp_mkdir_p( dirname( $target ) );
				if ( copy( $real_source, $target ) ) {
					$notice = array(
						'type'    => 'success',
						'message' => sprintf( __( 'Copied %s into wp-content/uploads/cablemover-import.json.', 'cablemover-core' ), esc_html( $raw_path ) ),
					);
				} else {
					$notice['message'] = __( 'Could not copy the file to wp-content/uploads.', 'cablemover-core' );
				}
			}
		}
	}

	if ( 'success' === $notice['type'] ) {
		cm_save_import_progress(
			array(
				'phase'  => 'posts',
				'offset' => 0,
				'done'   => false,
				'total'  => 0,
			)
		);
	}

	set_transient( 'cm_import_upload_notice', $notice, MINUTE_IN_SECONDS );
	wp_safe_redirect( $redirect );
	exit;
}
add_action( 'admin_post_cm_upload_import', 'cm_handle_import_upload' );

/**
 * Handle resetting saved import progress.
 *
 * @return void
 */
function cm_handle_reset_progress() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to import CableMover data.', 'cablemover-core' ) );
	}
	check_admin_referer( 'cm_import_progress_nonce' );
	delete_option( 'cm_import_progress' );
	wp_safe_redirect( admin_url( 'admin.php?page=cablemover-import' ) );
	exit;
}
add_action( 'admin_post_cm_reset_progress', 'cm_handle_reset_progress' );

/**
 * Read and decode the prepared import JSON payload.
 *
 * @return array|WP_Error
 */
function cm_read_import_payload() {
	$path = cm_import_file_path();
	if ( ! is_readable( $path ) ) {
		return new WP_Error( 'cm_missing_file', __( 'Import file not found. Upload cablemover-data.json first.', 'cablemover-core' ) );
	}

	$raw = file_get_contents( $path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	if ( false === $raw || '' === trim( $raw ) ) {
		return new WP_Error( 'cm_empty_file', __( 'Import file is empty or unreadable.', 'cablemover-core' ) );
	}

	$payload = json_decode( $raw, true );
	if ( ! is_array( $payload ) || empty( $payload['posts'] ) || ! is_array( $payload['posts'] ) ) {
		return new WP_Error( 'cm_invalid_json', __( 'Import file does not contain a valid "posts" array.', 'cablemover-core' ) );
	}

	return $payload;
}

/**
 * Convert an ISO date from the export file to a WordPress MySQL datetime.
 *
 * @param string $value Date string.
 * @return string
 */
function cm_import_wp_date( $value ) {
	$value = is_string( $value ) ? trim( $value ) : '';
	if ( '' === $value ) {
		return gmdate( 'Y-m-d H:i:s' );
	}
	$timestamp = strtotime( $value );
	return false !== $timestamp ? gmdate( 'Y-m-d H:i:s', $timestamp ) : gmdate( 'Y-m-d H:i:s' );
}

/**
 * Find an existing post by post type and slug (any status).
 *
 * @param string $post_type Post type.
 * @param string $slug      Post slug.
 * @return int Post ID or 0.
 */
function cm_find_post_id( $post_type, $slug ) {
	$query = new WP_Query(
		array(
			'name'            => $slug,
			'post_type'       => $post_type,
			'post_status'     => 'any',
			'posts_per_page'  => 1,
			'no_found_rows'   => true,
			'fields'          => 'ids',
			'suppress_filters' => true,
		)
	);

	return ! empty( $query->posts ) ? (int) $query->posts[0] : 0;
}

/**
 * Build a lookup of relationship fields from includes/acf-groups.php.
 *
 * @return array<string, array<string, array{key: string, target_type: string}>>
 */
function cm_import_relation_field_map() {
	static $map = null;
	if ( null !== $map ) {
		return $map;
	}

	$map    = array();
	$groups = require CABLEMOVER_CORE_DIR . 'includes/acf-groups.php';
	if ( ! is_array( $groups ) ) {
		return $map;
	}

	foreach ( $groups as $group ) {
		if ( ! is_array( $group ) || empty( $group['fields'] ) || ! is_array( $group['fields'] ) ) {
			continue;
		}
		$post_type = isset( $group['location'][0][0]['value'] ) ? (string) $group['location'][0][0]['value'] : '';
		if ( '' === $post_type ) {
			continue;
		}
		foreach ( $group['fields'] as $field ) {
			if ( ! is_array( $field ) || ! isset( $field['type'] ) || 'relationship' !== $field['type'] ) {
				continue;
			}
			$name        = isset( $field['name'] ) ? (string) $field['name'] : '';
			$key         = isset( $field['key'] ) ? (string) $field['key'] : '';
			$target_type = '';
			if ( ! empty( $field['post_type'] ) ) {
				$targets     = (array) $field['post_type'];
				$target_type = (string) reset( $targets );
			}
			if ( '' !== $name ) {
				$map[ $post_type ][ $name ] = array(
					'key'         => $key,
					'target_type' => $target_type,
				);
			}
		}
	}

	return $map;
}

/**
 * Insert or update up to 25 posts including their terms, ACF fields, and meta.
 *
 * @param array $items   Export post items.
 * @param array $payload Full export payload (used for term names).
 * @return string[] Errors encountered.
 */
function cm_import_posts_batch( $items, $payload ) {
	$errors        = array();
	$allowed_types = array_merge( cm_get_post_type_slugs(), array( 'post' ) );
	$term_names    = isset( $payload['terms'] ) && is_array( $payload['terms'] ) ? $payload['terms'] : array();

	foreach ( $items as $index => $item ) {
		if ( ! is_array( $item ) ) {
			$errors[] = sprintf( 'Invalid item at index %d.', (int) $index );
			continue;
		}

		$post_type = isset( $item['postType'] ) ? sanitize_key( (string) $item['postType'] ) : '';
		$slug      = isset( $item['slug'] ) ? sanitize_title( (string) $item['slug'] ) : '';
		if ( ! in_array( $post_type, $allowed_types, true ) || '' === $slug ) {
			$errors[] = sprintf( 'Skipped invalid post type or slug at index %d.', (int) $index );
			continue;
		}

		$title       = isset( $item['title'] ) ? sanitize_text_field( (string) $item['title'] ) : '';
		$content     = isset( $item['content'] ) ? wp_kses_post( (string) $item['content'] ) : '';
		$excerpt     = isset( $item['excerpt'] ) ? wp_kses_post( (string) $item['excerpt'] ) : '';
		$date        = cm_import_wp_date( isset( $item['date'] ) ? $item['date'] : '' );
		$modified    = cm_import_wp_date( isset( $item['modified'] ) ? $item['modified'] : $date );
		$menu_order  = isset( $item['menuOrder'] ) ? (int) $item['menuOrder'] : 0;
		$existing_id = cm_find_post_id( $post_type, $slug );

		$postarr = array(
			'post_type'         => $post_type,
			'post_name'         => $slug,
			'post_title'        => $title,
			'post_content'      => $content,
			'post_excerpt'      => $excerpt,
			'post_status'       => 'publish',
			'post_date'         => $date,
			'post_date_gmt'     => $date,
			'post_modified'     => $modified,
			'post_modified_gmt' => $modified,
			'menu_order'        => $menu_order,
		);
		if ( $existing_id ) {
			$postarr['ID'] = $existing_id;
		}

		$post_id = wp_insert_post( $postarr, true );
		if ( is_wp_error( $post_id ) ) {
			$errors[] = sprintf( '%s/%s: %s', $post_type, $slug, $post_id->get_error_message() );
			continue;
		}

		if ( ! empty( $item['taxonomies'] ) && is_array( $item['taxonomies'] ) ) {
			foreach ( $item['taxonomies'] as $taxonomy => $slugs ) {
				if ( ! is_string( $taxonomy ) || ! taxonomy_exists( $taxonomy ) || ! is_array( $slugs ) ) {
					continue;
				}
				$term_ids = array();
				foreach ( $slugs as $term_slug ) {
					$term_slug = sanitize_title( (string) $term_slug );
					if ( '' === $term_slug ) {
						continue;
					}
					$exists = term_exists( $term_slug, $taxonomy );
					if ( ! $exists ) {
						$name    = isset( $term_names[ $taxonomy ][ $term_slug ] ) ? (string) $term_names[ $taxonomy ][ $term_slug ] : $term_slug;
						$created = wp_insert_term(
							sanitize_text_field( $name ),
							$taxonomy,
							array( 'slug' => $term_slug )
						);
						if ( is_wp_error( $created ) ) {
							$errors[] = sprintf( '%s/%s: term %s (%s)', $post_type, $slug, $created->get_error_message(), $term_slug );
							continue;
						}
						$exists = $created;
					}
					$term_ids[] = is_array( $exists ) ? (int) $exists['term_id'] : (int) $exists;
				}
				$assigned = wp_set_object_terms( $post_id, $term_ids, $taxonomy, false );
				if ( is_wp_error( $assigned ) ) {
					$errors[] = sprintf( '%s/%s: %s', $post_type, $slug, $assigned->get_error_message() );
				}
			}
		}

		if ( ! empty( $item['acf'] ) && is_array( $item['acf'] ) ) {
			foreach ( $item['acf'] as $field_key => $value ) {
				$field_key = sanitize_key( (string) $field_key );
				if ( '' === $field_key ) {
					continue;
				}
				if ( function_exists( 'update_field' ) ) {
					update_field( $field_key, $value, $post_id );
				} else {
					update_post_meta( $post_id, $field_key, is_scalar( $value ) ? $value : maybe_serialize( $value ) );
				}
			}
		}

		if ( ! empty( $item['meta'] ) && is_array( $item['meta'] ) ) {
			foreach ( $item['meta'] as $meta_key => $value ) {
				$meta_key = sanitize_key( (string) $meta_key );
				if ( '' === $meta_key ) {
					continue;
				}
				update_post_meta( $post_id, $meta_key, is_scalar( $value ) ? $value : maybe_serialize( $value ) );
			}
		}
	}

	return $errors;
}

/**
 * Resolve relationship slugs to post IDs for up to 25 items.
 *
 * @param array $items Export post items.
 * @return string[] Errors encountered.
 */
function cm_import_relations_batch( $items ) {
	global $wpdb;

	$errors      = array();
	$field_map   = cm_import_relation_field_map();
	$allowed_types = array_merge( cm_get_post_type_slugs(), array( 'post' ) );

	foreach ( $items as $index => $item ) {
		if ( ! is_array( $item ) || empty( $item['relations'] ) || ! is_array( $item['relations'] ) ) {
			continue;
		}

		$post_type = isset( $item['postType'] ) ? sanitize_key( (string) $item['postType'] ) : '';
		$slug      = isset( $item['slug'] ) ? sanitize_title( (string) $item['slug'] ) : '';
		if ( ! in_array( $post_type, $allowed_types, true ) || '' === $slug ) {
			continue;
		}

		$post_id = cm_find_post_id( $post_type, $slug );
		if ( ! $post_id ) {
			$errors[] = sprintf( 'Relation source not found: %s/%s', $post_type, $slug );
			continue;
		}

		foreach ( $item['relations'] as $field_name => $target_slug ) {
			$field_name = sanitize_key( (string) $field_name );
			if ( '' === $field_name ) {
				continue;
			}

			$def         = isset( $field_map[ $post_type ][ $field_name ] ) ? $field_map[ $post_type ][ $field_name ] : array();
			$field_key   = isset( $def['key'] ) ? (string) $def['key'] : '';
			$target_type = isset( $def['target_type'] ) ? (string) $def['target_type'] : '';
			$relation_meta_key = '_cm_relation_' . $field_name;

			if ( null === $target_slug || '' === $target_slug ) {
				delete_post_meta( $post_id, $relation_meta_key );
				if ( '' !== $field_key ) {
					delete_post_meta( $post_id, $field_key );
				}
				continue;
			}

			$target_slug = sanitize_title( (string) $target_slug );
			if ( '' === $target_slug ) {
				continue;
			}

			$target_id = 0;
			if ( '' !== $target_type ) {
				$target_id = (int) $wpdb->get_var(
					$wpdb->prepare(
						"SELECT ID FROM {$wpdb->posts}
						WHERE post_name = %s AND post_type = %s AND post_status NOT IN ('trash', 'auto-draft')
						ORDER BY ID ASC LIMIT 1",
						$target_slug,
						$target_type
					)
				);
			} else {
				$target_id = (int) $wpdb->get_var(
					$wpdb->prepare(
						"SELECT ID FROM {$wpdb->posts}
						WHERE post_name = %s AND post_status NOT IN ('trash', 'auto-draft')
						ORDER BY ID ASC LIMIT 1",
						$target_slug
					)
				);
			}

			if ( ! $target_id ) {
				$errors[] = sprintf( '%s/%s.%s -> %s not found', $post_type, $slug, $field_name, $target_slug );
				continue;
			}

			if ( '' !== $field_key ) {
				if ( function_exists( 'update_field' ) ) {
					update_field( $field_key, array( $target_id ), $post_id );
				} else {
					update_post_meta( $post_id, $field_key, array( $target_id ) );
				}
			}
			update_post_meta( $post_id, $relation_meta_key, $target_slug );
		}
	}

	return $errors;
}

/**
 * AJAX handler: process one batch of 25 posts or relations.
 *
 * @return void
 */
function cm_ajax_import_batch() {
	check_ajax_referer( 'cm_import_nonce', 'nonce' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( array( 'message' => __( 'Permission denied.', 'cablemover-core' ) ), 403 );
	}

	$phase  = isset( $_POST['phase'] ) ? sanitize_key( wp_unslash( $_POST['phase'] ) ) : 'posts';
	$offset = isset( $_POST['offset'] ) ? max( 0, (int) $_POST['offset'] ) : 0;
	if ( ! in_array( $phase, array( 'posts', 'relations' ), true ) ) {
		$phase = 'posts';
	}

	$payload = cm_read_import_payload();
	if ( is_wp_error( $payload ) ) {
		wp_send_json(
			array(
				'ok'        => false,
				'phase'     => $phase,
				'done'      => false,
				'total'     => 0,
				'nextOffset' => $offset,
				'nextPhase' => $phase,
				'errors'    => array( $payload->get_error_message() ),
			)
		);
	}

	$posts  = $payload['posts'];
	$total  = count( $posts );
	$slice  = array_slice( $posts, $offset, 25 );
	$errors = ( 'posts' === $phase )
		? cm_import_posts_batch( $slice, $payload )
		: cm_import_relations_batch( $slice );

	$next_offset = $offset + count( $slice );
	if ( 'posts' === $phase ) {
		if ( $next_offset >= $total ) {
			$next_phase = $total > 0 ? 'relations' : 'done';
			$next_offset = $total > 0 ? 0 : $next_offset;
			$done       = 0 === $total;
		} else {
			$next_phase = 'posts';
			$done       = false;
		}
	} else {
		$done       = $next_offset >= $total;
		$next_phase = $done ? 'done' : 'relations';
	}

	if ( $done ) {
		cm_clear_cache();
	}

	cm_save_import_progress(
		array(
			'phase'  => $next_phase,
			'offset' => $next_offset,
			'done'   => $done,
			'total'  => $total,
		)
	);

	wp_send_json(
		array(
			'ok'         => true,
			'phase'      => $phase,
			'done'       => $done,
			'total'      => $total,
			'nextOffset' => $next_offset,
			'nextPhase'  => $next_phase,
			'errors'     => array_values( $errors ),
		)
	);
}
add_action( 'wp_ajax_cm_import_batch', 'cm_ajax_import_batch' );

/**
 * Render the Status admin page.
 *
 * @return void
 */
function cm_render_status_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$notice = '';
	if ( isset( $_POST['cm_clear_cache'] ) ) {
		check_admin_referer( 'cm_clear_cache_nonce' );
		cm_clear_cache();
		$notice = '<div class="notice notice-success is-dismissible"><p>' . esc_html__( 'CableMover caches cleared.', 'cablemover-core' ) . '</p></div>';
	}

	$wpgraphql_active = class_exists( 'WPGraphQL' );
	$acf_active       = function_exists( 'acf_add_local_field_group' );
	$post_types       = cm_get_post_type_slugs();
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'CableMover Status', 'cablemover-core' ); ?></h1>
		<?php echo $notice; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from esc_html__ above. ?>
		<h2><?php esc_html_e( 'Plugin Checks', 'cablemover-core' ); ?></h2>
		<table class="widefat striped" role="presentation">
			<tbody>
				<tr>
					<th><?php esc_html_e( 'WPGraphQL', 'cablemover-core' ); ?></th>
					<td><?php echo $wpgraphql_active ? esc_html__( 'Active', 'cablemover-core' ) : esc_html__( 'Inactive', 'cablemover-core' ); ?></td>
				</tr>
				<tr>
					<th><?php esc_html_e( 'Advanced Custom Fields (ACF)', 'cablemover-core' ); ?></th>
					<td><?php echo $acf_active ? esc_html__( 'Active', 'cablemover-core' ) : esc_html__( 'Inactive', 'cablemover-core' ); ?></td>
				</tr>
				<tr>
					<th><?php esc_html_e( 'GraphQL Endpoint', 'cablemover-core' ); ?></th>
					<td><a href="<?php echo esc_url( home_url( '/graphql' ) ); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html( home_url( '/graphql' ) ); ?></a></td>
				</tr>
				<tr>
					<th><?php esc_html_e( 'Article Count', 'cablemover-core' ); ?></th>
					<td><?php echo esc_html( (string) ( wp_count_posts( 'post' )->publish ?? 0 ) ); ?></td>
				</tr>
			</tbody>
		</table>

		<h2><?php esc_html_e( 'Published Content Counts', 'cablemover-core' ); ?></h2>
		<table class="widefat striped" role="presentation">
			<thead>
				<tr>
					<th><?php esc_html_e( 'Post Type', 'cablemover-core' ); ?></th>
					<th><?php esc_html_e( 'Published', 'cablemover-core' ); ?></th>
				</tr>
			</thead>
			<tbody>
				<?php foreach ( $post_types as $post_type ) : ?>
					<?php $stats = wp_count_posts( $post_type ); ?>
					<tr>
						<td><code><?php echo esc_html( $post_type ); ?></code></td>
						<td><?php echo esc_html( (string) ( is_object( $stats ) && isset( $stats->publish ) ? (int) $stats->publish : 0 ) ); ?></td>
					</tr>
				<?php endforeach; ?>
			</tbody>
		</table>

		<h2><?php esc_html_e( 'Cache', 'cablemover-core' ); ?></h2>
		<form method="post">
			<?php wp_nonce_field( 'cm_clear_cache_nonce' ); ?>
			<input type="hidden" name="cm_clear_cache" value="1" />
			<button type="submit" class="button"><?php esc_html_e( 'Clear GraphQL Caches', 'cablemover-core' ); ?></button>
		</form>

		<h2><?php esc_html_e( 'Alternative Import Path', 'cablemover-core' ); ?></h2>
		<p>
			<?php
			printf(
				/* translators: %s: export file path */
				esc_html__( 'You can also import %s through Tools → Import → WordPress (WXR 1.2). It creates the same posts, terms, and ACF meta without using the batched importer.', 'cablemover-core' ),
				'<code>export/cablemover-wordpress.xml</code>' // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static literal markup.
			);
			?>
		</p>
	</div>
	<?php
}

/**
 * Enqueue and print importer JavaScript on the import page.
 *
 * @param int $total Total posts in the prepared JSON file.
 * @return void
 */
function cm_enqueue_importer_script( $total ) {
	wp_register_script( 'cm-importer', false, array(), '1.0.0', true );
	wp_enqueue_script( 'cm-importer' );
	wp_localize_script(
		'cm-importer',
		'cmImportConfig',
		array(
			'ajaxUrl'  => admin_url( 'admin-ajax.php' ),
			'nonce'    => wp_create_nonce( 'cm_import_nonce' ),
			'total'    => (int) $total,
			'progress' => cm_import_progress(),
			'labels'   => array(
				'starting'  => __( 'Importing…', 'cablemover-core' ),
				'complete'  => __( 'Import complete.', 'cablemover-core' ),
				'runAgain'  => __( 'Run Import Again', 'cablemover-core' ),
				'start'     => __( 'Start Import', 'cablemover-core' ),
				'resume'    => __( 'Resume Import', 'cablemover-core' ),
				'failed'    => __( 'Import request failed.', 'cablemover-core' ),
				'phase'     => __( 'Phase', 'cablemover-core' ),
			),
		)
	);

	$js = <<<'JS'
(function () {
  var cfg = window.cmImportConfig || {};
  var btn = document.getElementById('cm-start-import');
  var bar = document.getElementById('cm-progress-bar');
  var status = document.getElementById('cm-import-status');
  var errors = document.getElementById('cm-import-errors');
  if (!btn || !bar || !status) return;

  var progress = cfg.progress || {};
  var state = {
    phase: progress.done ? 'posts' : (progress.phase || 'posts'),
    offset: progress.done ? 0 : (parseInt(progress.offset, 10) || 0),
    done: false
  };
  var total = parseInt(cfg.total, 10) || 0;

  function addError(message) {
    if (!errors) return;
    var li = document.createElement('li');
    li.textContent = String(message);
    errors.appendChild(li);
  }

  function render(pct, text) {
    bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
    status.textContent = text;
  }

  function currentPercent() {
    if (state.done) return 100;
    var ratio = total > 0 ? Math.min(1, state.offset / total) : 0;
    return 'posts' === state.phase ? ratio * 50 : 50 + ratio * 50;
  }

  function initialLabel() {
    if (progress.done) return cfg.labels.complete + ' ' + cfg.labels.runAgain;
    if (state.offset > 0 || 'relations' === state.phase) {
      return cfg.labels.resume + ' (' + cfg.labels.phase + ': ' + state.phase + ', ' + state.offset + '/' + total + ')';
    }
    return cfg.labels.start;
  }

  if (progress.done) {
    render(100, cfg.labels.complete);
  } else {
    render(currentPercent(), cfg.labels.phase + ': ' + state.phase + ' (' + state.offset + '/' + total + ')');
  }
  btn.textContent = initialLabel();

  function runBatch() {
    var body = new URLSearchParams();
    body.append('action', 'cm_import_batch');
    body.append('nonce', cfg.nonce || '');
    body.append('phase', state.phase);
    body.append('offset', String(state.offset));

    fetch(cfg.ajaxUrl || '', { method: 'POST', credentials: 'same-origin', body: body })
      .then(function (response) { return response.json(); })
      .then(function (res) {
        if (!res || !res.ok) {
          var messages = (res && res.errors && res.errors.length) ? res.errors : [cfg.labels.failed];
          messages.forEach(addError);
          render(currentPercent(), cfg.labels.failed);
          btn.disabled = false;
          return;
        }
        if (res.errors && res.errors.length) {
          res.errors.slice(0, 10).forEach(addError);
        }
        state.phase = res.nextPhase || 'done';
        state.offset = parseInt(res.nextOffset, 10) || 0;
        state.done = !!res.done;
        if (state.done) {
          render(100, cfg.labels.complete);
          btn.textContent = cfg.labels.runAgain;
          btn.disabled = false;
          return;
        }
        render(currentPercent(), cfg.labels.starting + ' ' + cfg.labels.phase + ': ' + state.phase + ' (' + state.offset + '/' + (res.total || total) + ')');
        runBatch();
      })
      .catch(function (err) {
        addError(cfg.labels.failed + ' ' + (err && err.message ? err.message : ''));
        render(currentPercent(), cfg.labels.failed);
        btn.disabled = false;
      });
  }

  btn.addEventListener('click', function () {
    if (errors) errors.innerHTML = '';
    if (progress.done || state.done || state.phase === 'done') {
      state.phase = 'posts';
      state.offset = 0;
      state.done = false;
      progress.done = false;
    }
    btn.disabled = true;
    btn.textContent = cfg.labels.starting;
    runBatch();
  });
})();
JS;

	wp_add_inline_script( 'cm-importer', $js );
}

/**
 * Render the Import Data admin page.
 *
 * @return void
 */
function cm_render_import_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$notice  = get_transient( 'cm_import_upload_notice' );
	if ( is_array( $notice ) && isset( $notice['message'] ) ) {
		delete_transient( 'cm_import_upload_notice' );
		$class = 'success' === $notice['type'] ? 'notice-success' : 'notice-error';
		echo '<div class="notice ' . esc_attr( $class ) . ' is-dismissible"><p>' . esc_html( (string) $notice['message'] ) . '</p></div>';
	}

	$path    = cm_import_file_path();
	$exists  = is_readable( $path );
	$total   = 0;
	$payload = $exists ? cm_read_import_payload() : null;
	if ( is_array( $payload ) ) {
		$total = count( $payload['posts'] );
	}
	$progress = cm_import_progress();

	if ( $exists ) {
		cm_enqueue_importer_script( $total );
	}
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'CableMover Import Data', 'cablemover-core' ); ?></h1>
		<p><?php esc_html_e( 'Upload export/cablemover-data.json (or provide its path inside wp-content) to import providers, plans, locations, coverage, FAQs, and articles into WordPress.', 'cablemover-core' ); ?></p>

		<h2><?php esc_html_e( '1. Prepare JSON File', 'cablemover-core' ); ?></h2>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" enctype="multipart/form-data">
			<input type="hidden" name="action" value="cm_upload_import" />
			<?php wp_nonce_field( 'cm_upload_nonce' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="cm-import-file"><?php esc_html_e( 'Upload .json', 'cablemover-core' ); ?></label></th>
					<td><input type="file" id="cm-import-file" name="cm_import_file" accept=".json,application/json" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="cm-import-path"><?php esc_html_e( 'Or path in wp-content', 'cablemover-core' ); ?></label></th>
					<td>
						<input type="text" class="regular-text" id="cm-import-path" name="cm_import_path" value="<?php echo esc_attr( cm_import_default_source_path() ); ?>" />
						<p class="description"><?php esc_html_e( 'Relative to wp-content, e.g. wp-content/cablemover-data.json', 'cablemover-core' ); ?></p>
					</td>
				</tr>
			</table>
			<?php submit_button( __( 'Upload / Copy JSON', 'cablemover-core' ), 'secondary', 'cm_upload_submit', false ); ?>
		</form>

		<hr />

		<h2><?php esc_html_e( '2. Run Batched Import', 'cablemover-core' ); ?></h2>
		<?php if ( ! $exists ) : ?>
			<p><?php esc_html_e( 'No prepared JSON file found at wp-content/uploads/cablemover-import.json. Upload or copy the export file above.', 'cablemover-core' ); ?></p>
		<?php elseif ( is_wp_error( $payload ) ) : ?>
			<div class="notice notice-error"><p><?php echo esc_html( $payload->get_error_message() ); ?></p></div>
		<?php else : ?>
			<p>
				<?php
				printf(
					/* translators: %s: number of posts */
					esc_html__( 'Total posts in file: %s', 'cablemover-core' ),
					esc_html( number_format_i18n( $total ) )
				);
				?>
			</p>
			<p>
				<strong><?php esc_html_e( 'Target file:', 'cablemover-core' ); ?></strong>
				<code><?php echo esc_html( str_replace( trailingslashit( ABSPATH ), '', $path ) ); ?></code>
			</p>
			<div class="cm-progress-track" style="max-width: 600px; height: 18px; background: #f0f0f0; border: 1px solid #c3c4c7; margin: 12px 0;">
				<div id="cm-progress-bar" style="height: 100%; width: 0%; background: #2271b1; transition: width 0.2s ease;"></div>
			</div>
			<p id="cm-import-status"><?php echo esc_html( sprintf( __( 'Phase: %s (%d/%d)', 'cablemover-core' ), $progress['phase'], (int) $progress['offset'], $total ) ); ?></p>
			<p>
				<button type="button" id="cm-start-import" class="button button-primary">
					<?php echo $progress['done'] ? esc_html__( 'Import Complete — Run Again', 'cablemover-core' ) : ( ! empty( $progress['offset'] ) || 'relations' === $progress['phase'] ? esc_html__( 'Resume Import', 'cablemover-core' ) : esc_html__( 'Start Import', 'cablemover-core' ) ); ?>
				</button>
			</p>
			<ul id="cm-import-errors" style="color: #b32d2e;"></ul>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top: 12px;">
				<input type="hidden" name="action" value="cm_reset_progress" />
				<?php wp_nonce_field( 'cm_import_progress_nonce' ); ?>
				<button type="submit" class="button-link-delete"><?php esc_html_e( 'Reset saved progress', 'cablemover-core' ); ?></button>
			</form>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Import the JSON file from WP-CLI: wp cm import [path/to/cablemover-data.json]
 *
 * @param string[] $args       Positional arguments.
 * @param string[] $assoc_args Associative arguments.
 * @return void
 */
function cm_cli_import( $args, $assoc_args ) {
	unset( $assoc_args );

	$path = ! empty( $args[0] ) ? (string) $args[0] : cm_import_file_path();
	if ( ! is_readable( $path ) ) {
		WP_CLI::error( sprintf( 'Import file not readable: %s', $path ) );
		return;
	}

	$raw = file_get_contents( $path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	$payload = is_string( $raw ) ? json_decode( $raw, true ) : null;
	if ( ! is_array( $payload ) || empty( $payload['posts'] ) || ! is_array( $payload['posts'] ) ) {
		WP_CLI::error( 'Invalid JSON payload: expected a "posts" array.' );
		return;
	}

	$posts  = $payload['posts'];
	$total  = count( $posts );
	$errors = array();

	foreach ( array( 'posts', 'relations' ) as $phase ) {
		for ( $offset = 0; $offset < $total; $offset += 25 ) {
			$slice        = array_slice( $posts, $offset, 25 );
			$batch_errors = 'posts' === $phase
				? cm_import_posts_batch( $slice, $payload )
				: cm_import_relations_batch( $slice );
			$errors       = array_merge( $errors, $batch_errors );
			WP_CLI::log( sprintf( '%s: %d/%d', $phase, min( $offset + 25, $total ), $total ) );
		}
	}

	cm_clear_cache();
	cm_save_import_progress(
		array(
			'phase'  => 'done',
			'offset' => $total,
			'done'   => true,
			'total'  => $total,
		)
	);

	foreach ( array_slice( $errors, 0, 20 ) as $error ) {
		WP_CLI::warning( $error );
	}
	WP_CLI::success( sprintf( 'Imported %d posts with %d errors.', $total, count( $errors ) ) );
}

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	WP_CLI::add_command( 'cm import', 'cm_cli_import' );
}
