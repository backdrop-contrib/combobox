<?php
/**
 * @file
 * Pages behind the field widget's Add and Edit buttons.
 */

/**
 * Page callback: asks which kind of entry to add, where there are several.
 */
function combobox_dialog_add_page() {
  $type = combobox_dialog_type();
  $bundles = isset($_GET['bundles']) && is_string($_GET['bundles']) ? explode(',', $_GET['bundles']) : array();
  // Lists only what this user may add, whatever the address asks for.
  $paths = $type ? combobox_dialog_add_paths($type, $bundles) : array();
  if (!$paths) {
    return MENU_ACCESS_DENIED;
  }

  $query = array('combobox_dialog' => $type);
  if (isset($_GET['combobox_name']) && is_string($_GET['combobox_name'])) {
    $query['combobox_name'] = $_GET['combobox_name'];
  }
  $items = array();
  foreach ($paths as $path => $label) {
    $items[] = l($label, $path, array('query' => $query));
  }
  return array(
    '#theme' => 'item_list',
    '#items' => $items,
    '#attributes' => array('class' => array('combobox-dialog-types')),
  );
}

/**
 * Page callback: tells the dialog that its form has been saved.
 *
 * @see combobox_dialog_deliver()
 */
function combobox_dialog_saved_page() {
  // "... has been created" is plain to see in the box, and would otherwise
  // appear on some later page. Warnings and errors are left to do just that.
  backdrop_get_messages('status');
  return array('#markup' => t('Saved.'));
}

/**
 * Splits the address of a field's list into the field and what is being edited.
 *
 * @return array
 *   The field's name, entity type, bundle and entity ID ('' for a new one).
 */
function combobox_options_context() {
  $context = isset($_GET['context']) && is_string($_GET['context']) ? $_GET['context'] : '';
  return array_pad(explode(':', $context, 4), 4, '');
}

/**
 * Access callback: only for a list this user has been given the box for.
 *
 * The token was made with the form, so it shows that the user could open that
 * form and that nothing in the address has been changed.
 */
function combobox_options_access() {
  $context = isset($_GET['context']) && is_string($_GET['context']) ? $_GET['context'] : '';
  $token = isset($_GET['token']) && is_string($_GET['token']) ? $_GET['token'] : '';
  return $context !== '' && $token !== '' && backdrop_valid_token($token, 'combobox:' . $context);
}

/**
 * Page callback: returns a field's list as it now stands, delivered as JSON.
 */
function combobox_options_page() {
  list($field_name, $entity_type, $bundle, $id) = combobox_options_context();
  $field = field_info_field($field_name);
  $instance = field_info_instance($entity_type, $field_name, $bundle);
  if (!$field || !$instance || $instance['widget']['type'] != 'combobox') {
    return MENU_NOT_FOUND;
  }

  $info = entity_get_info($entity_type);
  if ($id !== '') {
    $entity = entity_load($entity_type, $id);
  }
  else {
    $bundle_key = $info['entity keys']['bundle'];
    $entity = entity_create($entity_type, $bundle_key ? array($bundle_key => $bundle) : array());
  }
  if (!$entity) {
    return MENU_NOT_FOUND;
  }

  $list = combobox_field_list($field, $instance, $entity_type, $entity);
  $rows = combobox_rows($list['#options'], $list['#combobox_style'], $list['#combobox_shorten']);
  return array(
    'options' => combobox_option_tags($rows, $list['#combobox_links']),
    'columns' => array_filter($rows['cells']) ? json_encode(combobox_column_settings($list['#combobox_columns'])) : NULL,
  );
}
