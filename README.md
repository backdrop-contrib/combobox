# Combobox

A combo box for Backdrop CMS: a box you can type in or choose from, using only
the keyboard if you like. It is a widget for fields, and a form element for
developers.

What you type is completed to the one entry it can mean. Type `Hel` where the
list holds *Hello* and *Goodbye*, press Enter, and the value is *Hello*, never
a new entry called "Hel". A browser's own `<input list>` and most
autocomplete widgets store whatever was typed, which is how a list ends up
holding both "UK" and "United Kingdom".

The same rule runs on the server, so a value is checked properly even with
JavaScript turned off.

![A combobox open below its box, listing customers in four columns: name, account, town and balance](images/combobox-columns.png)

## Features

- A **field widget** for List, Term reference and Entity reference fields:
  choose Combobox when adding a field, or change an existing field's widget.
  Term reference fields can allow new terms.
- **Extra columns** for Entity reference fields: tick which fields of the
  referenced content to show, and find an entry by any of them.
- **Add and Edit buttons** beside a reference field: add or change an entry in a
  dialog, without leaving the form you are filling in.
- Two styles: **list** (the value must be one of the entries) and **combo**
  (an entry not in the list is accepted as new).
- A drop-down arrow opens the whole list, as a select list does; or type.
- Typing narrows the list and highlights the first match.
- Several columns, with headings, if you want them: show an account number and
  town beside each customer, and find the customer by typing any of them.
- Long entries that start alike are shortened in the list, so you can see how
  they differ. You choose the length, or turn it off.
- The drop-down list can be resized: drag the grip in its bottom corner.
- Down / Up move the highlight; Alt+Down or F4 opens and closes the list;
  Escape closes it; Enter or Tab takes the highlighted entry.
- Text that could mean more than one entry is refused with a clear message,
  rather than guessed at or added.
- Accessible: follows the WAI-ARIA combobox pattern, and works in high-contrast
  modes.
- No third-party library.

## Requirements

None beyond Backdrop CMS core.

## Installation

- Install this module using the official Backdrop CMS instructions at
  https://docs.backdropcms.org/documentation/extend-with-modules.
- Site builders: when adding a List, Term reference or Entity reference field to
  a content type, choose **Combobox** as its widget.
- Developers use the `combobox` element in their forms; see MANUAL.md.
- To try it, also enable **Combobox example** and visit
  Configuration > Development > Combobox example.

## Documentation

Additional documentation is located in the Wiki:
https://github.com/backdrop-contrib/combobox/wiki/Documentation

## Known Issues

- While creating this module we found a bug in Backdrop core's token browser:
  on a page with a "Browse available tokens" link, its script can take over
  every button, not only its own. Buttons stop working and their text changes to
  "Collapse" or "Expand". Combobox guards its own buttons against this, but
  others can still be affected, such as the dropdown buttons in Views and an
  editor's toolbar. Reloading the page puts them right until it happens again.
  See https://github.com/backdrop/backdrop-issues/issues/7278.

## Issues

Bugs and feature requests should be reported in the Issue Queue:
https://github.com/backdrop-contrib/combobox/issues

## Security

Reviewed on 31 December 2026 for the kinds of vulnerability reported in the
Drupal security advisories of 7 October to 21 December 2026. Those advisories
were for Drupal and do not apply to Backdrop directly; this module was checked
for the same classes of mistake.

Please report security issues privately to security@backdropcms.org, not in the
issue queue.

## Current Maintainers

- Steve Moorhouse (albanycomputers) (https://github.com/albanycomputers)

## Credits

- Written for Backdrop CMS by Steve Moorhouse, Albany Computer Services.

## Notes About Use of AI

This module was developed with significant help from AI tools, which were used to write code, plan features and test. The maintainer directs the work, and reviews the code before a full release. Alpha and beta versions are for testing, and may not have been fully reviewed yet.

Please look over the code and tell us about anything odd, or anywhere it doesn't follow Backdrop best practice. Issues and pull requests are welcome.

## License

This project is GPL v2 software. See the LICENSE.txt file in this directory
for complete text.
