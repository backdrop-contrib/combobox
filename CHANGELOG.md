# Changelog

## 1.x-1.0.0-beta1 (2026-12-31)

- New: the `combobox` form element, in list and combo styles.
- New: a Combobox widget for List, Term reference and Entity reference fields,
  with one or several values. Term reference fields can allow new terms.
- Extra columns for Entity reference fields: tick the fields to show beside each
  entry, such as an account number. They are searched too.
- Add and Edit buttons beside reference fields, opening the form in a dialog.
- Typed text is completed to the one entry it can mean (exact, then
  case-insensitive, then unique prefix), in the browser and on the server.
- Ambiguous text is refused with a list of the entries it could mean.
- Keyboard: typing narrows the list; Down / Up, Alt+Down / F4, Escape, Enter
  and Tab as in Windows. WAI-ARIA combobox pattern.
- Looks like a box to type in: a separate arrow button, and a "Type or choose"
  prompt when empty. `#select_on_entry` selects the text when clicked into.
- Drop-down arrow button: opens the whole list on the current entry (mouse),
  not a Tab stop.
- The list opens above the box where there is more room there, and never runs past
  the window or dialog it is in.
- A read-only or disabled box can't be opened or changed.
- A long list can be resized by dragging its corner.
- Several columns: an option can be a row, with optional headings, widths and
  alignment (`#combobox_columns`). List style searches every column.
- Entries sharing a label are told apart by the columns needed, or their key. An
  option (`#combobox_shorten`) shows every column instead.
- Long entries that start alike are shortened in the list, and shown in full when
  it is dragged wide enough. The length is a setting (`#combobox_shorten_length`).
- Cascading boxes through `#ajax`: the event defaults to `change`, the box
  stays enabled and does not move during the request, and focus returns to a
  replaced box.
- Combobox example submodule with a demonstration form, including a Year,
  Month, weeks cascade.
