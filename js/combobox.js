/**
 * @file
 * Keyboard-first behaviour for the combobox form element.
 *
 * Keys, as in Windows:
 * - typing narrows the list to entries starting with what is typed and
 *   highlights the first;
 * - Down / Up move the highlight (Down opens the list);
 * - Alt+Down or F4 opens or closes the list; Escape closes it;
 * - Enter or Tab with the list open takes the highlighted entry;
 * - otherwise, on Enter or on leaving the box, the text is completed to the
 *   one entry it can mean, using the same rule as combobox_match() on the
 *   server.
 */
(function comboboxModule($) {

  'use strict';

  Backdrop.combobox = Backdrop.combobox || {};

  /**
   * Returns the single option some typed text can mean, or null.
   *
   * An exact match wins outright, then a unique case-insensitive match, then
   * a unique prefix match; failing any of those, the other columns. Ambiguity
   * is never guessed at. Must stay in step with combobox_match() in
   * combobox.module.
   *
   * @param {string[]} all
   *   The option labels.
   * @param {string} typed
   *   What was typed, trimmed.
   * @param {string[][]} [cells]
   *   The further columns to search, one list for each option.
   *
   * @return {string|null}
   *   The option meant, or null.
   */
  Backdrop.combobox.uniqueOption = function uniqueOption(all, typed, cells) {
    const lower = typed.toLowerCase();

    function isExact(option) {
      return option === typed;
    }

    function isSameIgnoringCase(option) {
      return option.toLowerCase() === lower;
    }

    function isPrefixed(option) {
      return lower !== '' && option.toLowerCase().indexOf(lower) === 0;
    }

    function hasSameCell(option, i) {
      return lower !== '' && !!cells && cells[i].some(isSameIgnoringCase);
    }

    function hasPrefixedCell(option, i) {
      return !!cells && cells[i].some(isPrefixed);
    }

    const groups = [
      all.filter(isExact),
      all.filter(isSameIgnoringCase),
      all.filter(isPrefixed),
      all.filter(hasSameCell),
      all.filter(hasPrefixedCell)
    ];
    for (let i = 0; i < groups.length; i++) {
      if (groups[i].length === 1) {
        return groups[i][0];
      }
      if (groups[i].length > 1) {
        return null;
      }
    }
    return null;
  };

  /**
   * Runs a function when one of the module's own buttons is pressed.
   *
   * Nothing else gets to see the click. Core's token browser (token.js) takes
   * every button on the page for one of its own, and replaces its content with
   * "Expand" or "Collapse".
   *
   * @param {HTMLButtonElement} button
   *   The button.
   * @param {Function} handler
   *   Called with the click event.
   */
  Backdrop.combobox.onPress = function onPress(button, handler) {
    function onClick(event) {
      event.stopImmediatePropagation();
      handler(event);
    }

    button.addEventListener('click', onClick, true);
  };

  /**
   * Sets up one combobox input; called by jQuery with the input as `this`.
   */
  function initBox() {
    $(this).data('combobox', new Backdrop.combobox.Box(this));
    const focus = Backdrop.combobox.focus;
    const lost = !document.activeElement || document.activeElement === document.body;
    if (lost && focus && focus.name === this.name && Date.now() - focus.time < 5000) {
      this.focus();
      this.setSelectionRange(this.value.length, this.value.length);
    }
  }

  /**
   * Remembers which combobox last had focus, for the restore in initBox().
   *
   * @param {FocusEvent} event
   *   The focusin event.
   */
  function rememberFocus(event) {
    if (event.target.classList && event.target.classList.contains('combobox-input')) {
      Backdrop.combobox.focus = {name: event.target.name, time: Date.now()};
    }
  }

  /**
   * Returns the ID of the entry an option element stands for.
   *
   * @param {HTMLOptionElement} option
   *   The option.
   *
   * @return {string|null}
   *   The ID, or null where the list does not carry any.
   */
  function optionKey(option) {
    return option.getAttribute('data-key');
  }

  /**
   * Returns whether the user may edit the entry an option element stands for.
   *
   * @param {HTMLOptionElement} option
   *   The option.
   *
   * @return {boolean}
   *   True if they may.
   */
  function optionEditable(option) {
    return option.hasAttribute('data-edit');
  }

  /**
   * Shortens long entries that start alike, so that their differences show.
   *
   * "Minutes of the annual general meeting held in Leeds" and "... in York"
   * become "Minutes of… in Leeds" and "Minutes of… in York". Only words shared
   * by every entry starting that way are left out, so nothing that tells two
   * entries apart is lost.
   *
   * @param {string[]} texts
   *   The entries listed.
   * @param {number} longLength
   *   Entries are only shortened where one is longer than this.
   *
   * @return {string[]}
   *   What to show for each, in the same order.
   */
  Backdrop.combobox.shortenStarts = function shortenStarts(texts, longLength) {
    // Entries with this much in common belong together.
    const alikeLength = 24;
    // About how much of the shared start to keep.
    const keptLength = 12;
    // Leaving out less than this would save nothing.
    const savedLength = 12;
    const result = texts.slice();
    const groups = new Map();
    const owners = new Map();

    function addToGroup(text, i) {
      const start = text.slice(0, alikeLength);
      if (text.length < alikeLength) {
        return;
      }
      if (!groups.has(start)) {
        groups.set(start, []);
      }
      groups.get(start).push(i);
    }

    function isLong(i) {
      return texts[i].length > longLength;
    }

    function shortenGroup(group) {
      if (group.length < 2 || !group.some(isLong)) {
        return;
      }
      const first = texts[group[0]];
      let shared = first.length;
      group.forEach(function compare(i) {
        let same = 0;
        while (same < shared && texts[i][same] === first[same]) {
          same++;
        }
        shared = same;
      });
      // Start from a whole word, and keep the word before it for its sense.
      const wordStart = first.lastIndexOf(' ', shared - 1) + 1;
      const from = first.lastIndexOf(' ', wordStart - 2) + 1;
      const to = first.lastIndexOf(' ', keptLength);
      if (to > 0 && from - to >= savedLength) {
        group.forEach(function shorten(i) {
          result[i] = texts[i].slice(0, to) + '… ' + texts[i].slice(from);
        });
      }
    }

    function noteOwner(text, i) {
      owners.set(text, (owners.get(text) || new Set()).add(texts[i]));
    }

    function restoreIfShared(text, i) {
      return owners.get(text).size > 1 ? texts[i] : text;
    }

    texts.forEach(addToGroup);
    groups.forEach(shortenGroup);
    // Two groups can come out the same. Those entries stay as they were.
    result.forEach(noteOwner);
    return result.map(restoreIfShared);
  };

  /**
   * Returns an option element's columns: the first, then any others.
   *
   * @param {HTMLOptionElement} option
   *   The option.
   *
   * @return {string[]}
   *   The columns.
   */
  function optionCells(option) {
    const cells = option.getAttribute('data-cells');
    return cells ? JSON.parse(cells) : [option.value];
  }

  /**
   * Returns all but the first column.
   *
   * @param {string[]} row
   *   The columns.
   *
   * @return {string[]}
   *   The other columns.
   */
  function otherCells(row) {
    return row.slice(1);
  }

  /**
   * Returns an option element's value.
   *
   * @param {HTMLOptionElement} option
   *   The option.
   *
   * @return {string}
   *   Its value.
   */
  function optionValue(option) {
    return option.value;
  }

  /**
   * Keeps focus in the input while an entry or the arrow is pressed.
   *
   * Otherwise blur would close the list before the click lands.
   *
   * @param {MouseEvent} event
   *   The mousedown event.
   */
  function keepFocus(event) {
    event.preventDefault();
  }

  /**
   * Behaviour: turns each combobox input into a keyboard-driven list.
   *
   * Also puts the cursor back after an AJAX replace. A cascade (Year, then
   * Month) replaces the dependent boxes, and the operator has usually just
   * tabbed into one of them; core's ajax.js does not restore focus, so the
   * keyboard would be left on the page body.
   */
  Backdrop.behaviors.combobox = {
    attach: function attach(context) {
      $('input.combobox-input', context).once('combobox', initBox);
    }
  };

  document.addEventListener('focusin', rememberFocus);

  /**
   * One combo box: its input, its options and its list.
   *
   * @param {HTMLInputElement} input
   *   The text input rendered by theme_combobox().
   */
  Backdrop.combobox.Box = function Box(input) {
    const datalist = document.getElementById(input.getAttribute('list'));
    this.input = input;
    this.readOptions(datalist ? datalist.querySelectorAll('option') : []);
    // Indexes into this.options of the entries listed, and their elements.
    this.shown = [];
    this.items = [];
    this.active = -1;
    this.resized = false;
    // The greatest height the list has been dragged to, and which side of the
    // box it is on: see place().
    this.maxHeight = '';
    this.above = false;
    // The entries whose text has been shortened: see fitText().
    this.shortened = [];
    this.shortenLength = parseInt(input.getAttribute('data-combobox-shorten'), 10) || 0;
    // The value last announced with a 'change' event.
    this.announced = input.value;

    // Our list replaces the browser's datalist popup.
    input.removeAttribute('list');

    // The popup is a frame round the list, so that its rounded corners clip the
    // list's scrollbar and the resize grip has somewhere to sit.
    this.popup = document.createElement('span');
    this.popup.className = 'combobox-popup';
    this.popup.hidden = true;
    this.listbox = document.createElement('ul');
    this.listbox.id = input.id + '-listbox';
    this.listbox.className = 'combobox-listbox';
    this.listbox.setAttribute('role', 'listbox');
    this.listbox.hidden = true;
    this.grip = document.createElement('span');
    this.grip.className = 'combobox-grip';
    this.grip.setAttribute('aria-hidden', 'true');
    this.popup.appendChild(this.listbox);
    this.popup.appendChild(this.grip);
    input.parentNode.appendChild(this.popup);
    input.setAttribute('aria-controls', this.listbox.id);

    // Screen readers name the list after the box's own label.
    if (input.labels && input.labels.length) {
      const label = input.labels[0];
      label.id = label.id || input.id + '-label';
      this.listbox.setAttribute('aria-labelledby', label.id);
    }
    else if (input.hasAttribute('aria-label')) {
      this.listbox.setAttribute('aria-label', input.getAttribute('aria-label'));
    }

    // The drop-down arrow, for the mouse: opens the whole list, as a select
    // does. Not a Tab stop, so the keyboard path is unchanged,
    // and it does not take focus from the box when pressed.
    this.toggle = document.createElement('button');
    this.toggle.type = 'button';
    this.toggle.className = 'combobox-toggle';
    this.toggle.tabIndex = -1;
    this.toggle.setAttribute('aria-label', Backdrop.t('Show list'));
    this.toggle.setAttribute('aria-controls', this.listbox.id);
    input.parentNode.insertBefore(this.toggle, this.popup);
    input.parentNode.classList.add('combobox-has-toggle');

    const box = this;
    let justFocused = false;

    // With #select_on_entry, entering the box selects its text, so typing
    // replaces the old entry rather than adding to it.
    function onFocus() {
      justFocused = true;
      input.select();
    }

    // The click that gave the box focus then places the cursor, which undoes
    // the selection. A later click places the cursor as usual.
    function onClick() {
      if (justFocused && input.selectionStart === input.selectionEnd) {
        input.select();
      }
      justFocused = false;
    }

    // The browser's own 'change' on leaving the box: complete the text first,
    // then let it through only if it is news.
    function onChange(event) {
      box.complete();
      if (input.value === box.announced) {
        event.stopImmediatePropagation();
        return;
      }
      box.announced = input.value;
    }

    function onInput() {
      justFocused = false;
      box.onInput();
    }

    function onKeydown(event) {
      box.onKeydown(event);
    }

    function onBlur() {
      box.close();
      box.complete();
    }

    function onToggleClick() {
      if (box.isLocked()) {
        return;
      }
      if (document.activeElement !== input) {
        input.focus();
      }
      if (box.listbox.hidden) {
        box.openAll();
      }
      else {
        box.close();
      }
    }

    // Dragging the grip resizes the popup. Height is a maximum, so a list
    // narrowed by typing still shrinks to fit. Above the box the grip is at the
    // top, so dragging up is what makes it taller.
    function onGripDown(event) {
      const startX = event.clientX;
      const startY = event.clientY;
      const startWidth = box.popup.offsetWidth;
      const startHeight = box.popup.offsetHeight;
      const fullWidth = box.fullWidth();

      function onGripMove(moveEvent) {
        box.popup.style.width = Math.max(input.offsetWidth, startWidth + moveEvent.clientX - startX) + 'px';
        const taller = box.above ? startY - moveEvent.clientY : moveEvent.clientY - startY;
        box.maxHeight = Math.max(80, startHeight + taller) + 'px';
        box.popup.style.maxHeight = box.maxHeight;
        box.fitText(fullWidth);
      }

      function onGripUp() {
        box.grip.removeEventListener('pointermove', onGripMove);
        box.grip.removeEventListener('pointerup', onGripUp);
        box.grip.removeEventListener('pointercancel', onGripUp);
      }

      box.resized = true;
      box.grip.setPointerCapture(event.pointerId);
      box.grip.addEventListener('pointermove', onGripMove);
      box.grip.addEventListener('pointerup', onGripUp);
      box.grip.addEventListener('pointercancel', onGripUp);
    }

    function onListClick(event) {
      const item = event.target.closest('[role="option"]');
      if (item) {
        box.choose(parseInt(item.getAttribute('data-index'), 10));
      }
    }

    // The capture phase, so it runs before jQuery's (and so #ajax's) handlers
    // and can stop a second 'change' for a value choose() already announced.
    input.addEventListener('change', onChange, true);
    if (input.hasAttribute('data-combobox-select')) {
      input.addEventListener('focus', onFocus);
      input.addEventListener('click', onClick);
    }
    input.addEventListener('input', onInput);
    input.addEventListener('keydown', onKeydown);
    input.addEventListener('blur', onBlur);
    this.popup.addEventListener('mousedown', keepFocus);
    this.grip.addEventListener('pointerdown', onGripDown);
    this.listbox.addEventListener('click', onListClick);
    this.toggle.addEventListener('mousedown', keepFocus);
    Backdrop.combobox.onPress(this.toggle, onToggleClick);
  };

  Backdrop.combobox.Box.prototype = {

    /**
     * Reads the entries from option elements.
     *
     * @param {NodeList|Array} options
     *   The option elements.
     */
    readOptions: function readOptions(options) {
      const input = this.input;
      this.options = Array.from(options, optionValue);
      this.rows = Array.from(options, optionCells);
      this.keys = Array.from(options, optionKey);
      this.editable = Array.from(options, optionEditable);
      // Column settings, or null for a plain list.
      this.columns = input.hasAttribute('data-combobox-columns') ? JSON.parse(input.getAttribute('data-combobox-columns')) : null;
      this.count = 0;
      // In combo style only the text itself is matched, as on the server.
      const isList = input.getAttribute('data-combobox-style') === 'list';
      this.searched = this.columns && isList ? this.rows.map(otherCells) : null;
    },

    /**
     * Narrows the list to what has been typed and highlights the first.
     *
     * Entries whose text matches come before those matching on another column.
     */
    onInput: function onInput() {
      const lower = this.input.value.trim().toLowerCase();

      const searched = this.searched;
      const byText = [];
      const byCell = [];

      function startsWithTyped(text) {
        return text.toLowerCase().indexOf(lower) === 0;
      }

      function sort(option, i) {
        if (startsWithTyped(option)) {
          byText.push(i);
        }
        else if (searched && searched[i].some(startsWithTyped)) {
          byCell.push(i);
        }
      }

      this.options.forEach(sort);
      const shown = byText.concat(byCell);
      if (lower === '' || !shown.length) {
        this.close();
        return;
      }
      this.open(shown, 0);
    },

    /**
     * Handles the combo box keys.
     *
     * @param {KeyboardEvent} event
     *   The keydown event.
     */
    onKeydown: function onKeydown(event) {
      // These keys belong to the input method while it composes a character.
      if (event.isComposing) {
        return;
      }

      const isOpen = !this.listbox.hidden;
      const toggle = (event.key === 'ArrowDown' && event.altKey) || event.key === 'F4';

      if (toggle) {
        event.preventDefault();
        if (isOpen) {
          this.close();
        }
        else {
          this.openAll();
        }
        return;
      }

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          if (!isOpen) {
            this.openAll();
          }
          else {
            this.highlight(Math.min(this.active + 1, this.shown.length - 1));
          }
          break;

        case 'ArrowUp':
          if (isOpen) {
            event.preventDefault();
            this.highlight(Math.max(this.active - 1, 0));
          }
          break;

        case 'Escape':
          if (isOpen) {
            event.preventDefault();
            this.close();
          }
          break;

        case 'Enter':
          if (isOpen && this.active >= 0) {
            // Take the highlighted entry; do not submit the form.
            event.preventDefault();
            this.choose(this.active);
          }
          else {
            // Settle the value before the form is submitted.
            this.complete();
          }
          break;

        case 'Tab':
          if (isOpen && this.active >= 0) {
            this.choose(this.active);
          }
          break;
      }
    },

    /**
     * Opens the whole list, highlighting the current value if it is listed.
     */
    openAll: function openAll() {
      const current = this.options.indexOf(this.input.value);
      this.open(Array.from(this.options.keys()), current >= 0 ? current : 0);
    },

    /**
     * Shows a set of options with one highlighted.
     *
     * @param {number[]} shown
     *   Indexes into this.options of the entries to list.
     * @param {number} active
     *   The index to highlight.
     */
    open: function open(shown, active) {
      const box = this;
      const listbox = this.listbox;
      const wasOpen = !this.popup.hidden;

      if (this.isLocked()) {
        return;
      }

      function firstCell(optionIndex) {
        return box.columns ? box.rows[optionIndex][0] : box.options[optionIndex];
      }

      const texts = shown.map(firstCell);
      const shortened = this.shortenLength ? Backdrop.combobox.shortenStarts(texts, this.shortenLength) : texts;

      function addItem(optionIndex, i) {
        const item = document.createElement('li');
        item.id = listbox.id + '-' + i;
        item.setAttribute('role', 'option');
        item.setAttribute('data-index', i);
        if (box.columns) {
          box.addCells(item, [shortened[i]].concat(box.rows[optionIndex].slice(1)));
          item.setAttribute('aria-label', box.rows[optionIndex].filter(Boolean).join(', '));
        }
        else {
          item.textContent = shortened[i];
        }
        if (shortened[i] !== texts[i]) {
          // The whole text, for the mouse and for screen readers.
          item.title = texts[i];
          if (!box.columns) {
            item.setAttribute('aria-label', texts[i]);
          }
          box.shortened.push({
            element: box.columns ? item.firstChild : item,
            full: texts[i],
            short: shortened[i]
          });
        }
        listbox.appendChild(item);
        box.items.push(item);
      }

      this.shown = shown;
      this.items = [];
      this.shortened = [];
      listbox.innerHTML = '';
      if (this.columns) {
        this.addHeadings();
      }
      shown.forEach(addItem);
      this.listbox.hidden = !shown.length;
      this.popup.hidden = !shown.length;
      // No grip on a list that already fits, unless it has been resized or can
      // be widened to show shortened entries in full.
      this.grip.hidden = !this.resized && !this.shortened.length && listbox.scrollHeight <= listbox.clientHeight;
      if (this.resized) {
        this.fitText(this.fullWidth());
      }
      this.place(wasOpen);
      this.input.setAttribute('aria-expanded', shown.length ? 'true' : 'false');
      this.highlight(shown.length ? active : -1);
    },

    /**
     * Returns how wide the open list must be to show every entry in full.
     *
     * @return {number}
     *   The width in pixels, or Infinity where a column's own width is too
     *   small for its text.
     */
    fullWidth: function fullWidth() {
      const style = this.popup.style;
      const width = style.width;

      function isCutOff(entry) {
        return entry.element.scrollWidth > entry.element.clientWidth;
      }

      if (!this.shortened.length) {
        return 0;
      }
      this.showText('full');
      style.width = 'max-content';
      style.maxWidth = 'none';
      const needed = this.shortened.some(isCutOff) ? Infinity : this.popup.offsetWidth;
      style.width = width;
      style.maxWidth = '';
      this.showText('short');
      return needed;
    },

    /**
     * Shows shortened entries in full where the list has been made wide enough.
     *
     * All of them change together, so that the list stays easy to compare.
     *
     * @param {number} fullWidth
     *   The return value of fullWidth().
     */
    fitText: function fitText(fullWidth) {
      this.showText(this.popup.offsetWidth >= fullWidth ? 'full' : 'short');
    },

    /**
     * Shows one form of the entries that have been shortened.
     *
     * @param {string} form
     *   Either 'full' or 'short'.
     */
    showText: function showText(form) {
      function setText(entry) {
        if (entry.element.textContent !== entry[form]) {
          entry.element.textContent = entry[form];
        }
      }

      this.shortened.forEach(setText);
    },

    /**
     * Fills one row with its columns.
     *
     * @param {HTMLElement} row
     *   The row's element.
     * @param {string[]} cells
     *   The text of each column.
     */
    addCells: function addCells(row, cells) {
      for (let i = 0; i < this.columnCount(); i++) {
        const cell = document.createElement('span');
        cell.className = 'combobox-cell';
        if (this.columns[i] && this.columns[i].align) {
          cell.classList.add('combobox-cell-' + this.columns[i].align);
        }
        cell.textContent = cells[i] || '';
        row.appendChild(cell);
      }
    },

    /**
     * Sets the column widths and adds the heading row, if there are headings.
     *
     * Screen readers read each row as one entry, so the headings are only for
     * the eye.
     */
    addHeadings: function addHeadings() {
      const widths = [];
      const headings = [];
      for (let i = 0; i < this.columnCount(); i++) {
        const column = this.columns[i] || {};
        widths.push(column.width || 'auto');
        headings.push(column.label || '');
      }
      this.listbox.classList.add('combobox-columns');
      this.listbox.style.gridTemplateColumns = widths.join(' ');
      if (headings.some(Boolean)) {
        const row = document.createElement('li');
        row.className = 'combobox-headings';
        row.setAttribute('role', 'presentation');
        row.setAttribute('aria-hidden', 'true');
        this.addCells(row, headings);
        this.listbox.classList.add('combobox-has-headings');
        this.listbox.appendChild(row);
      }
    },

    /**
     * Returns the number of columns in the widest row.
     *
     * @return {number}
     *   The number of columns.
     */
    columnCount: function columnCount() {
      if (!this.count) {
        this.count = 1;
        for (let i = 0; i < this.rows.length; i++) {
          this.count = Math.max(this.count, this.rows[i].length);
        }
      }
      return this.count;
    },

    /**
     * Returns whether the box can't be changed at the moment.
     *
     * @return {boolean}
     *   True if it is disabled or read-only.
     */
    isLocked: function isLocked() {
      return this.input.disabled || this.input.readOnly;
    },

    /**
     * Returns the part of the window where the list would be visible.
     *
     * Less than the whole window inside anything that scrolls or cuts off what
     * does not fit, such as a dialog.
     *
     * @return {object}
     *   The 'top', 'right', 'bottom' and 'left' edges, in pixels.
     */
    visibleArea: function visibleArea() {
      const page = document.documentElement;
      const area = {top: 0, right: page.clientWidth, bottom: page.clientHeight, left: 0};
      let element = this.popup.parentElement;
      while (element && element !== document.body && element !== page) {
        const style = window.getComputedStyle(element);
        const edges = element.getBoundingClientRect();
        if (style.overflowY !== 'visible') {
          area.top = Math.max(area.top, edges.top);
          area.bottom = Math.min(area.bottom, edges.bottom);
        }
        if (style.overflowX !== 'visible') {
          area.left = Math.max(area.left, edges.left);
          area.right = Math.min(area.right, edges.right);
        }
        element = element.parentElement;
      }
      return area;
    },

    /**
     * Puts the popup where all of it can be seen.
     *
     * Below the box, or above where there is more room for it there; no taller
     * than that room; and moved left where it would run off the side.
     *
     * @param {boolean} wasOpen
     *   Whether the list was open already. If it was above the box it stays
     *   there, rather than jumping about as typing shortens it.
     */
    place: function place(wasOpen) {
      const popup = this.popup;
      // Clear of the edge, and of the gap between the box and the list.
      const gap = 6;
      popup.style.left = '';
      popup.style.maxHeight = this.maxHeight;

      const area = this.visibleArea();
      const box = this.input.getBoundingClientRect();
      const below = area.bottom - box.bottom - gap;
      const above = box.top - area.top - gap;
      const height = popup.offsetHeight;
      this.above = (wasOpen && this.above) || (height > below && above > below);
      popup.classList.toggle('is-above', this.above);
      const room = this.above ? above : below;
      if (height > room) {
        popup.style.maxHeight = Math.max(80, room) + 'px';
      }

      const edges = popup.getBoundingClientRect();
      const over = edges.right - area.right;
      if (over > 0) {
        popup.style.left = -Math.min(over, Math.max(edges.left - area.left, 0)) + 'px';
      }
    },

    /**
     * Closes the list.
     */
    close: function close() {
      this.listbox.hidden = true;
      this.popup.hidden = true;
      this.input.setAttribute('aria-expanded', 'false');
      this.input.removeAttribute('aria-activedescendant');
      this.active = -1;
    },

    /**
     * Highlights one listed option.
     *
     * @param {number} index
     *   Index into the shown options, or -1 for none.
     */
    highlight: function highlight(index) {
      const items = this.items;
      for (let i = 0; i < items.length; i++) {
        const on = i === index;
        items[i].classList.toggle('is-active', on);
        items[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      this.active = index;
      if (index >= 0 && items[index]) {
        this.input.setAttribute('aria-activedescendant', items[index].id);
        items[index].scrollIntoView({block: 'nearest'});
      }
      else {
        this.input.removeAttribute('aria-activedescendant');
      }
    },

    /**
     * Takes one listed option as the value.
     *
     * @param {number} index
     *   Index into the shown options.
     */
    choose: function choose(index) {
      if (index < 0 || index >= this.shown.length) {
        return;
      }
      this.setValue(this.options[this.shown[index]]);
      this.close();
    },

    /**
     * Completes the typed text to the one option it can mean, if any.
     *
     * Text matching nothing, or several options, is left as typed: the server
     * accepts it as new (combo style) or says what is wrong.
     */
    complete: function complete() {
      const typed = this.input.value.trim();
      if (typed === '' || this.isLocked()) {
        return;
      }
      const match = Backdrop.combobox.uniqueOption(this.options, typed, this.searched);
      if (match !== null) {
        this.setValue(match);
      }
    },

    /**
     * Sets the input's text, announcing a change when it is news.
     *
     * Compared with the last announced value, not the current text: typing
     * "1996" and pressing Enter must still announce 1996, so that a cascade
     * updates straight away rather than when the box is left.
     *
     * @param {string} value
     *   The new text.
     */
    setValue: function setValue(value) {
      this.input.value = value;
      if (value !== this.announced) {
        this.announced = value;
        $(this.input).trigger('change');
      }
      $(this.input).trigger('combobox:text');
    }
  };

})(jQuery);
