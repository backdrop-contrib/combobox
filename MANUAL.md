# Combobox manual

Type a few letters and the list narrows to the entries that start with them.
Press Enter, and the box takes the highlighted one.

![Typing "ro" in a Town box lists Rotherham and Rothwell, with Rotherham highlighted](images/combobox-typing.png)

## Why we created it, and where the idea came from

Choosing from a list on a web form usually means one of two things:

- A **select list** shows everything, but you can't type more than the start of
  an entry to find it, and it has room for only one column.
- An **autocomplete** box lets you type, but shows nothing until you do, so you
  have to know what you are looking for. Many of them also keep whatever was
  typed. That is how a list ends up holding both "UK" and "United Kingdom".

We wanted both in one box, for people who fill in forms all day and would rather
not reach for the mouse.

The inspiration is the combo box in **Visual FoxPro**, Microsoft's database
and desktop development tool. You could open the list or type into it, see
several columns side by side, and do it all from the keyboard. If *Hello* was in
the list, typing "Hel" and pressing Enter gave you *Hello*, never a new entry
called "Hel". That one rule is what this module is built around.

It isn't a copy. It adds what a website needs: it works with screen readers, and
checks every entry again on the server. If JavaScript is off you can still fill in
the box, though without the extras (see "Without JavaScript").

## On a content type

Combobox is a **widget**: another way of filling in fields you already know.
Add a List (text, integer or float), Term reference or Entity reference field in
Manage fields and choose **Combobox** as its widget. For a field you already
have, change its widget type. What is stored is the same as with a select list,
so you can change either way at any time without losing anything.

The settings are on the field's edit page, under **Combobox Settings**.

![The Combobox Settings box: size, extra columns, and the Add and Edit buttons](images/combobox-settings.png)

| Setting | Meaning |
|---|---|
| Size of the box | Its width in characters. |
| Shorten entries that start alike when longer than | A number of characters, 40 to begin with. 0 always shows entries in full. See "Long entries that start alike". |
| Allow new terms | Term reference only. A name not in the list is added to the vocabulary when the content is saved. Anyone who can edit the field can add terms, as with core's autocomplete. |
| Extra columns | Entity reference only. Fields to show beside each entry. |
| Shorten the text shown for entries with the same name | Entity reference only. On by default. See "Entries with the same name". |
| Show an Add button | References to content or terms. Opens the add form in a dialog. |
| Show an Edit button | The same, for the entry that is chosen. |

- **Several values:** each has a box of its own, with Add another and drag to
  reorder.
- **Entity reference to several content types:** the list shows each entry's type
  beside its title.
- **Terms or titles that are the same** are shown with their type or ID after
  them, so that you can choose either.
- **Every entry is sent with the page.** That suits lists of up to several
  hundred. For thousands use an autocomplete widget.
- As with a select list, a value the person editing may no longer choose, such
  as a reference to content they cannot see, shows as empty and is removed on
  saving.

### Extra columns

Tick the fields to show, and the list becomes a small table with headings: an
account number and town beside each customer, for example.

![A list of customers in four columns: name, account, town and balance](images/combobox-columns.png)

Typing any of them finds the entry. Here, part of an account number:

![Typing "c-10" lists the two customers whose account numbers start with it](images/combobox-search.png)

- They work for references to any type of entity, not only content.
- Values look as they do in the **Default** display of the referenced type (Manage
  display), so a masked value stays masked. A field hidden there can still be
  ticked, and then uses its standard format.
- Everyone who can use the field sees the columns, so tick nothing they should
  not see. Cells are blank for an entry or field the person may not view.
- Several values are joined with commas, and long text is cut at 60 characters.
  Images and long text fields are not offered.

### Entries with the same name

When two entries share a name, the box adds something in brackets to show which
one was chosen. With **Shorten the text shown for entries with the same name**
ticked, that is only the columns needed to tell them apart. Take this list:

| Name | Account | Town | Balance |
|---|---|---|---|
| Greenwood Lettings | B-1014 | Sheffield | 1,450.50 |
| John Smith | C-1021 | Doncaster | 35.00 |
| John Smith | C-1022 | Wakefield | 0.00 |

| Chosen | Shortened | Not shortened |
|---|---|---|
| Greenwood Lettings | Greenwood Lettings | Greenwood Lettings |
| The second John Smith | John Smith (C-1022) | John Smith (C-1022, Wakefield, 0.00) |

The first column that differs for all of them is used. If no single column will
do, it takes as few as it can, starting from the left. The list always shows every
column, and all of them can be searched.

### Long entries that start alike

In a narrow list, long entries that begin with the same words are hard to tell
apart. The words they share are left out:

| In full | In the list |
|---|---|
| Minutes of the annual general meeting held in the village hall on 14 March 2024 | Minutes of… on 14 March 2024 |
| Minutes of the annual general meeting held in the village hall on 12 March 2025 | Minutes of… on 12 March 2025 |

![A list of documents, with the three sets of minutes shortened](images/combobox-long.png)

- Only words that **every** entry starting that way shares are left out, so what
  makes them different always shows. Entries that would end up looking the same are
  left in full.
- Drag the list wide enough and they are shown in full. Pointing at one also shows
  its full text, and screen readers always read it in full.
- Type an entry as it is written in full. Once chosen, the box holds the full text.
- **Shorten entries that start alike when longer than** sets how long one of them
  has to be. A higher number shortens fewer, and 0 turns it off.

### Add and Edit buttons

![A customer chosen in a combobox, followed by a plus button and a pencil button](images/combobox-buttons.png)

The **plus** opens the normal form for adding content or a term, in a dialog. When
it is saved the dialog closes and the new entry is in the box. Text you had
typed that is not in the list becomes its title. Where the field takes several
content types, the dialog asks which one first.

The **pencil** opens the chosen entry in the same way. It appears only once
something is chosen.

![The dialog for editing a customer, with its title, account, town and balance](images/combobox-dialog.png)

- The form underneath is not touched, so nothing typed there is lost.
- Each button is shown only to people allowed to add or edit that entry.
- Closing the dialog asks first if something in it has been changed.
- If what was saved cannot be used by this field, because it is a different
  content type or unpublished, for example, a note beside the box says so.
- A field whose entries come from a View has no Add button, as there is no
  telling what the View would include.
- The buttons need JavaScript, and are hidden without it.

## Using the element

```php
$form['town'] = array(
  '#type' => 'combobox',
  '#title' => t('Town'),
  '#options' => backdrop_map_assoc(array('Barnsley', 'Doncaster', 'Rotherham')),
  '#combobox_style' => 'combo',
);
```

### Properties

| Property | Default | Meaning |
|---|---|---|
| `#options` | `array()` | Labels keyed by value, as for a select. One level only (no option groups). An option can also be a row of columns: see "Several columns". |
| `#combobox_columns` | `array()` | Headings, widths and alignment for options that are rows. |
| `#combobox_shorten` | `TRUE` | Tell options with the same label apart by only the columns needed. `FALSE` uses all of them. |
| `#combobox_shorten_length` | `40` | Shorten entries that start alike, in the list only, where one is longer than this many characters. `0` never does. |
| `#combobox_style` | `'list'` | `'list'`: the value must be one of the options. `'combo'`: text matching no option is accepted as a new value. |
| `#default_value` | | `list` style: an option key. `combo` style: the text. |
| `#select_on_entry` | `TRUE` for list, `FALSE` for combo | Whether clicking into the box selects its text, so that typing replaces it. Browsers always select it on Tab. |
| `#placeholder` | "Type or choose", or "Type…" when `#size` is under 15 | Shown in an empty box, to say it can be typed in. Set `''` for none. |
| `#size`, `#maxlength`, `#required`, `#attributes` | | As for a textfield. |

### The value

- **list** style: the matched option's **key**, as a select would give.
- **combo** style: the matched option's **label**, or the text as typed when
  it matches nothing. Use the same strings for keys and labels
  (`backdrop_map_assoc()`), since the value is the text either way. Test for a
  new entry with `!in_array($value, $options)`.
- An empty box gives `''`.

## Several columns

Give each option as a row instead of a label:

```php
$form['customer'] = array(
  '#type' => 'combobox',
  '#title' => t('Customer'),
  '#combobox_columns' => array(
    t('Name'),
    t('Account'),
    array('label' => t('Balance'), 'width' => '7em', 'align' => 'right'),
  ),
  '#options' => array(
    3 => array('Brightside Signs & Print', 'B-1003', '120.00'),
    21 => array('John Smith', 'C-1021', '35.00'),
    22 => array('John Smith', 'C-1022', '0.00'),
  ),
);
```

- The **first column** is the text the box shows. The value is still the
  option's key.
- `#combobox_columns` is optional. Each entry is a heading, or an array with any of
  `label`, `width` (a number with `px`, `em`, `rem`, `ch` or `%`) and `align`
  (`right` or `center`). A column with no width fits its contents, and all of
  them shrink on a narrow screen, so give a width to any that must not be cut
  short. With no labels there is no heading row.
- In **list** style the other columns are searched too: typing `B-1003` finds
  Brightside. Entries whose first column matches are listed first.
- In **combo** style only the first column is searched. Otherwise a new entry
  that happened to start like another column would turn into an existing one.
- Every value in the row is sent to the browser, so leave out anything the user
  should not see.

### Entries with the same label

In list style, entries sharing a label are told apart in the box by another
column, "John Smith (C-1022)", or by their key if there are none or they are the
same too. Set `#combobox_shorten` to `FALSE` to show every column instead. In combo style the value is the text itself, so labels should
be unique.

## How typed text is matched

The same rule runs in the browser and on the server (`combobox_match()`):

1. an **exact** match wins;
2. otherwise a **case-insensitive** match, if there is only one;
3. otherwise a **prefix** match, if there is only one;
4. in list style, if no label matches at all, the same for the other columns:
   a whole column first, then the start of one.

If two or more options match at the step that decides, the text is
**ambiguous** and the form shows an error listing them ("Roth could mean more
than one entry in Town: Rotherham, Rothwell"). This applies in combo style
too: accepting "Roth" as a new town is exactly what this element exists to
prevent.

In list style, text matching nothing is an error. In combo style it is a new
value.

## Keys

| Key | List closed | List open |
|---|---|---|
| typing | opens the list narrowed to entries starting with the text, first one highlighted | narrows it |
| Down | opens the whole list | moves the highlight down |
| Up | | moves the highlight up |
| Alt+Down, F4 | opens the whole list on the current entry | closes the list |
| Escape | | closes the list, text unchanged |
| Enter | completes the text, then submits the form as usual | takes the highlighted entry (does not submit) |
| Tab | completes the text and moves on | takes the highlighted entry and moves on |

A long list can be resized by dragging the grip in its bottom corner. The size
lasts until the page is reloaded.

Leaving the box by mouse completes the text the same way. Clicking an entry
takes it.

The **drop-down arrow** at the right-hand end of the box opens the whole
list on the current entry, as a select list does, and closes it again. It is
not a Tab stop and does not take the focus from the box, so a combobox is a
select list and a text box at once.

## Cascading boxes (Year, then Month, then Week)

![Year 2026 and month March are chosen, with a link for each Friday of that month](images/combobox-cascade.png)

Use core's `#ajax`: the next box's options are built in the form builder
from the value just chosen, and the AJAX callback returns that box.

```php
$year = isset($form_state['values']['year']) ? $form_state['values']['year'] : '';
$form['year'] = array(
  '#type' => 'combobox',
  '#title' => t('Year'),
  '#options' => backdrop_map_assoc(range(2026, 1952)),
  '#ajax' => array('callback' => 'mymodule_month_ajax', 'wrapper' => 'month-wrapper'),
  // Changing the year must not report errors elsewhere in the form.
  '#limit_validation_errors' => array(array('year')),
);
$form['month_wrapper'] = array('#type' => 'container', '#attributes' => array('id' => 'month-wrapper'));
$form['month_wrapper']['month'] = array(
  '#type' => 'combobox',
  '#title' => t('Month'),
  '#options' => mymodule_months_for($year),
);
```

What the element does for you:

- **The AJAX event defaults to `change`.** Core only defaults it for the
  types it knows, so without this a combobox's `#ajax` would never fire.
  The script announces `change` once per real change: when an entry is
  taken (Enter, Tab, click) or when the box is left with completed text.
  Leaving a box unchanged sends nothing.
- **The box stays enabled during the request** (`'disable' => FALSE`), so
  typing and Tab carry on normally. Override it in `#ajax` if you need to.
- **Nothing moves while it works.** Core's "Please wait" is replaced by a small
  spinner over the arrow, shown only if the request takes over half a second.
- **Focus comes back** to a combobox the AJAX reply replaced while the
  cursor was in it.

If the AJAX wrapper is laid out `inline`, to keep boxes side by side, hide the
empty `<div>` core adds for status messages with every reply, or it pushes the
next box onto a new line: `#my-wrapper > div:empty { display: none; }`.

What you do yourself: clear the boxes after the one that changed, so a
month from the old year never stays filled in. Before building them:

```php
if ($form_state['triggering_element']['#name'] == 'year') {
  unset($form_state['input']['month']);
}
```

The example module has a working Year, Month, weeks cascade, where the weeks
(at most five) are a plain row of links that filter the page by date.

## Without JavaScript

The box is a text input with a `<datalist>`, so the browser still offers the
entries, and the server applies the matching rule on submit.

These need JavaScript:

- the module's own list, with its arrow, columns, headings and resizing;
- completing the text before the form is submitted;
- the Add and Edit buttons, and cascading boxes.

## Theming

`theme_combobox()` renders a `span.combobox` holding the input and its
datalist. The script adds `.combobox-popup` holding `ul.combobox-listbox` with
`li[role=option]`
items; the highlighted one has `.is-active`. With several columns the list also has
`.combobox-columns`, each value is a `.combobox-cell`, and the headings are
`li.combobox-headings`. The arrow is
`button.combobox-toggle`. `css/combobox.css` uses system
colours (`Field`, `Highlight`) so it fits any theme.

## Developer notes

- The process callback moves `#options` to `#combobox_options`, because core
  validates any element with `#options` against the option keys and would
  refuse a new combo entry.
- `Backdrop.combobox.uniqueOption()` in `js/combobox.js` must stay in step
  with `combobox_match()`.

## Planned

- A Views exposed-filter option.
