/**
 * @file
 * The Add and Edit buttons beside a combobox field.
 *
 * Each opens the normal add or edit form in a dialog, as a page of its own in a
 * frame, so the form underneath is never submitted, rebuilt or left. When the
 * dialog's form is saved, only this field's list is fetched again.
 */
(function ($) {

  'use strict';

  /**
   * Shows the Edit button when the text is an entry the user may edit.
   *
   * @param {Backdrop.combobox.Box} box
   *   The combobox.
   * @param {HTMLElement|null} button
   *   Its Edit button.
   */
  function showEdit(box, button) {
    if (button) {
      const index = box.options.indexOf(box.input.value);
      button.hidden = index === -1 || !box.editable[index];
    }
  }

  /**
   * Replaces a combobox's entries, keeping the one it is on.
   *
   * Goes by ID, not by text: the entry may have been renamed, and one that
   * now shares its name with another is shown differently.
   *
   * @param {HTMLInputElement} input
   *   The combobox's input.
   * @param {object} list
   *   The list from the server: 'options' (HTML) and 'columns'.
   * @param {string|null} chosen
   *   The ID of the entry to change to, or null to stay on the same one.
   *
   * @return {boolean}
   *   False if the entry to change to is not in the list.
   */
  function refresh(input, list, chosen) {
    const box = $(input).data('combobox');
    const current = box.options.indexOf(input.value);
    const key = chosen !== null ? chosen : box.keys[current];
    const holder = document.createElement('datalist');
    holder.innerHTML = list.options;
    if (list.columns) {
      input.setAttribute('data-combobox-columns', list.columns);
    }
    else {
      input.removeAttribute('data-combobox-columns');
    }
    box.close();
    box.listbox.classList.remove('combobox-columns', 'combobox-has-headings');
    box.listbox.style.gridTemplateColumns = '';
    box.readOptions(holder.querySelectorAll('option'));

    const index = key ? box.keys.indexOf(key) : -1;
    if (index !== -1) {
      if (chosen === null) {
        // The same entry under a new name is not a change of value.
        box.announced = box.options[index];
      }
      box.setValue(box.options[index]);
    }
    $(input).trigger('combobox:text');
    return chosen === null || index !== -1;
  }

  /**
   * Fetches a field's list again after something was saved in the dialog.
   *
   * Every box of the same field is brought up to date, not only the one whose
   * button was pressed.
   *
   * @param {HTMLInputElement} input
   *   The combobox the dialog was opened from.
   * @param {HTMLElement} note
   *   Where to say that something went wrong.
   * @param {string} id
   *   The ID of what was saved.
   */
  function takeSaved(input, note, id) {
    const url = input.getAttribute('data-combobox-options');

    function onList(list) {
      let found = true;
      document.querySelectorAll('input[data-combobox-options]').forEach(function updateBox(other) {
        if (other === input) {
          found = refresh(other, list, id);
        }
        else if (other.getAttribute('data-combobox-options') === url) {
          refresh(other, list, null);
        }
      });
      if (!found) {
        note.textContent = Backdrop.t('Saved, but it is not one of the entries this field can use.');
      }
      input.focus();
    }

    function onFail() {
      note.textContent = Backdrop.t('Saved, but the list could not be updated. Save this form, then edit it again to choose the new entry.');
    }

    $.getJSON(url).done(onList).fail(onFail);
  }

  /**
   * Opens a form in a dialog.
   *
   * @param {string} url
   *   The address of the form.
   * @param {string} title
   *   What to call the dialog until the form has loaded.
   * @param {Function} onSaved
   *   Called with the ID of what was saved.
   */
  Backdrop.combobox.openDialog = function openDialog(url, title, onSaved) {
    const dialog = document.createElement('dialog');
    const heading = document.createElement('h2');
    const closeButton = document.createElement('button');
    const frame = document.createElement('iframe');
    let loads = 0;
    let isDirty = false;

    function markDirty() {
      isDirty = true;
    }

    function finish() {
      dialog.close();
      dialog.remove();
    }

    function askToClose(event) {
      event.preventDefault();
      if (!isDirty || window.confirm(Backdrop.t('Close without saving?'))) {
        finish();
      }
    }

    function onLoad() {
      const page = frame.contentDocument && frame.contentDocument.querySelector('.combobox-dialog-page');
      loads++;
      if (!page) {
        // The first page may be "access denied", which the user should see. After
        // that, it means that they followed a link out of the form.
        if (loads > 1) {
          finish();
        }
        return;
      }
      if (page.hasAttribute('data-saved')) {
        finish();
        onSaved(page.getAttribute('data-saved'));
        return;
      }
      heading.textContent = page.getAttribute('data-title') || title;
      frame.title = heading.textContent;
      frame.contentDocument.addEventListener('input', markDirty);
      frame.contentDocument.addEventListener('change', markDirty);
    }

    dialog.className = 'combobox-dialog';
    heading.id = 'combobox-dialog-title-' + Date.now();
    heading.textContent = title;
    dialog.setAttribute('aria-labelledby', heading.id);
    closeButton.type = 'button';
    closeButton.className = 'combobox-dialog-close';
    closeButton.textContent = Backdrop.t('Close');
    Backdrop.combobox.onPress(closeButton, askToClose);
    dialog.addEventListener('cancel', askToClose);
    frame.title = title;
    frame.addEventListener('load', onLoad);
    frame.src = url;

    const header = document.createElement('div');
    header.className = 'combobox-dialog-header';
    header.appendChild(heading);
    header.appendChild(closeButton);
    dialog.appendChild(header);
    dialog.appendChild(frame);
    document.body.appendChild(dialog);
    dialog.showModal();
  };

  /**
   * Sets up the buttons of one combobox; called by jQuery with the input.
   */
  function initButtons() {
    const input = this;
    const box = $(input).data('combobox');
    const item = input.closest('.form-item');
    const add = item.querySelector('.combobox-add');
    const edit = item.querySelector('.combobox-edit');
    const note = item.querySelector('.combobox-note');

    function onSaved(id) {
      takeSaved(input, note, id);
    }

    function open(button, url) {
      note.textContent = '';
      Backdrop.combobox.openDialog(url, button.getAttribute('aria-label'), onSaved);
    }

    function onAdd() {
      const text = input.value.trim();
      const isNew = text !== '' && Backdrop.combobox.uniqueOption(box.options, text, box.searched) === null;
      open(add, add.getAttribute('data-url') + (isNew ? '&combobox_name=' + encodeURIComponent(text) : ''));
    }

    function onEdit() {
      const index = box.options.indexOf(input.value);
      if (index !== -1) {
        open(edit, edit.getAttribute('data-url').replace('__id__', box.keys[index]));
      }
    }

    function onText() {
      showEdit(box, edit);
    }

    if (input.disabled || input.readOnly) {
      return;
    }
    if (add) {
      add.hidden = false;
      Backdrop.combobox.onPress(add, onAdd);
    }
    if (edit) {
      Backdrop.combobox.onPress(edit, onEdit);
    }
    $(input).on('input combobox:text', onText);
    onText();
  }

  /**
   * Behaviour: brings the Add and Edit buttons to life.
   */
  Backdrop.behaviors.comboboxDialog = {
    attach: function attach(context) {
      $('input[data-combobox-options]', context).once('combobox-dialog', initButtons);
    }
  };

})(jQuery);
