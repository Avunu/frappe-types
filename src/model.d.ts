/**
 * `frappe-types` — group: **frappe-model-meta**
 *
 * Declarations for `frappe.model.*`, `frappe.meta.*`, the global `locals` doc
 * cache, the core data shapes (`FrappeDoc`, `DocField`, `DocTypeMeta`), the
 * evaluated per-permlevel permission array (`Permission`) and the
 * `frappe.get_indicator` tuple (`IndicatorTuple`).
 *
 * Verified against **Frappe v16.68.0** (`git tag v16.68.0`, branch `version-16`)
 * at `apps/frappe`. Every non-obvious declaration cites the file and line it was
 * read from. Line numbers are only valid for v16.68.0 — re-verify on bump.
 *
 * Primary sources:
 * - `frappe/public/js/frappe/model/model.js`        (frappe.model core)
 * - `frappe/public/js/frappe/model/meta.js`         (frappe.meta + frappe.get_meta)
 * - `frappe/public/js/frappe/model/sync.js`         (locals population, docinfo)
 * - `frappe/public/js/frappe/model/create_new.js`   (new doc / child rows)
 * - `frappe/public/js/frappe/model/user_settings.js`
 * - `frappe/public/js/frappe/model/perm.js`         (`frappe.perm` and the `Permission` array)
 * - `frappe/public/js/frappe/model/workflow.js`     (`frappe.workflow`)
 * - `frappe/public/js/frappe/model/indicator.js`    (`frappe.get_indicator`)
 * - `frappe/public/js/frappe/provide.js`            (`locals` bootstrap)
 * - `frappe/core/doctype/docfield/docfield.json`    (authoritative DocField list)
 * - `frappe/core/doctype/doctype/doctype.json`      (authoritative DocType list)
 * - `frappe/desk/form/meta.py`                      (the `__*` sugar keys)
 * - `frappe/desk/form/load.py`                      (`get_docinfo`: the `DocInfo` keys)
 *
 * Design note on index signatures: `DocField`, `FrappeDoc` and `DocTypeMeta` all
 * carry `[key: string]: unknown`. Frappe documents are open bags — Custom Fields,
 * app-specific `df` flags and server-injected `__*` keys all land on these objects
 * at runtime. `unknown` (never `any`) keeps every unlisted read honest: the
 * consumer must narrow before using it, which is the correct outcome.
 */

// ---------------------------------------------------------------------------
// Cross-fragment imports
//
// SEAM NOTE — `FrappeIndicator` (the `$indicator-colors` union) is owned by
// `core.d.ts`. `IndicatorTuple` below is declared HERE because it is produced by
// `frappe/public/js/frappe/model/indicator.js`, which is this fragment's
// territory, and because `views.d.ts` already imports the name from `./model`.
// The import is type-only and `core.d.ts` imports from `./model` in turn; a
// type-only cycle between two `.d.ts` modules is legal and has no emit.
// ---------------------------------------------------------------------------
/// <reference path="./registry.d.ts" />
import type { FrappeIndicator, FrappeUserPermissionValue } from "./core";
import type { BaseControl, ControlDynamicLink, DisplayStatus, GridViewColumn } from "./ui/form";
import type { FrappeFileUploaderOptions } from "./ui/components";

/* -------------------------------------------------------------------------- */
/* Fieldtypes                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Every value of the DocField `fieldtype` Select.
 *
 * Source: `frappe/core/doctype/docfield/docfield.json` → the `fieldtype` field's
 * `options` (45 entries, `Vue Component` added in 16.60). Cross-checked against
 * `frappe/public/js/frappe/model/model.js:7-49` (`frappe.model.all_fieldtypes`),
 * which is the same list MINUS the four layout types (`Section Break`,
 * `Column Break`, `Tab Break`, `Fold`) — `all_fieldtypes` is the "pickable in a
 * control" list, not the full enum.
 */
export type FieldTypeName =
	| "Autocomplete"
	| "Attach"
	| "Attach Image"
	| "Attachment Gallery"
	| "Barcode"
	| "Button"
	| "Check"
	| "Code"
	| "Color"
	| "Column Break"
	| "Currency"
	| "Data"
	| "Date"
	| "Datetime"
	| "Duration"
	| "Dynamic Link"
	| "Float"
	| "Fold"
	| "Geolocation"
	| "Heading"
	| "HTML"
	| "HTML Editor"
	| "Icon"
	| "Image"
	| "Int"
	| "JSON"
	| "Link"
	| "Long Text"
	| "Markdown Editor"
	| "Password"
	| "Percent"
	| "Phone"
	| "Read Only"
	| "Rating"
	| "Section Break"
	| "Select"
	| "Signature"
	| "Small Text"
	| "Tab Break"
	| "Table"
	| "Table MultiSelect"
	| "Text"
	| "Text Editor"
	| "Time"
	| "Vue Component";

/**
 * The type actually stored on a `df.fieldtype`.
 *
 * Deliberately NOT a closed union: frappe itself synthesises pseudo-fieldtypes at
 * runtime that are absent from the DocType. `frappe/public/js/frappe/form/formatters.js:467`
 * rewrites `_user_tags` to `df = { ...df, fieldtype: "Tag" }`, and
 * `frappe/public/js/frappe/form/formatters.js:466` substitutes `{ fieldtype: "Data" }`
 * for masked fields.
 * `FieldTypeName | (string & {})` keeps editor completion for the 45 real types
 * while still accepting the runtime-only ones.
 */
export type FieldType = FieldTypeName | (string & {});

/**
 * Frappe stores booleans as `0 | 1` in the database, but its own desk JS
 * sometimes assigns real booleans over the top of a loaded docfield — e.g.
 * `frappe/public/js/frappe/form/grid.js:1081` `column.df.hidden = false;` and
 * `frappe/public/js/frappe/form/grid.js:1110` `column.df.hidden = true;`, against
 * `frappe/public/js/frappe/form/grid.js:1050` which writes `hidden = show ? 0 : 1`.
 * Any `df` flag frappe mutates client-side therefore has to accept both.
 */
export type FrappeCheck = 0 | 1;

/** A check field that frappe's own client code may overwrite with a boolean. */
export type FrappeCheckLoose = 0 | 1 | boolean;

/** `frappe/public/js/frappe/model/model.js:142` */
export type NumericFieldType = "Int" | "Float" | "Currency" | "Percent" | "Duration";

/** `frappe/public/js/frappe/model/model.js:66` */
export type LayoutFieldType = "Section Break" | "Column Break" | "Tab Break" | "Fold";

/** `frappe/public/js/frappe/model/model.js:146` */
export type TableFieldType = "Table" | "Table MultiSelect";

/* -------------------------------------------------------------------------- */
/* DocField                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * One entry of a Select control's option list.
 *
 * `df.options` is normally the newline-joined string straight out of the DB, but
 * `frappe/public/js/frappe/form/controls/select.js:61-68` accepts an array too
 * (`if (typeof this.df.options === "string") options = this.df.options.split("\n")`),
 * and `frappe/public/js/frappe/form/controls/select.js:158-177` (`parse_option`)
 * accepts each entry as either a bare string or a `{value,label,disabled,selected}`
 * object. `frappe/public/js/frappe/model/model.js:901`
 * (`frm.set_df_property("default_view", "options", default_views)`) is frappe
 * assigning a `string[]` in-tree.
 *
 * The same array feeds two other controls, which read more keys off the
 * object form: Autocomplete (`description`) and MultiCheck (`checked`,
 * `danger`, `warning`, `warning_title`, `label_class`, `description`).
 */
export type SelectOption =
	| string
	| {
			value?: string;
			label?: string;
			disabled?: boolean;
			selected?: boolean;
			/**
			 * A second line under the label, and part of what the search matches:
			 * frappe/public/js/frappe/form/controls/autocomplete.js:63, :78-79. MultiCheck
			 * puts it in the checkbox's `title`
			 * (frappe/public/js/frappe/form/controls/multicheck.js:179).
			 */
			description?: string;
			/** MultiCheck: starts checked — frappe/public/js/frappe/form/controls/multicheck.js:113. */
			checked?: boolean | FrappeCheck;
			/** MultiCheck: adds a red asterisk — frappe/public/js/frappe/form/controls/multicheck.js:165. */
			danger?: boolean | FrappeCheck;
			/** MultiCheck: adds an info icon — frappe/public/js/frappe/form/controls/multicheck.js:171. */
			warning?: boolean | FrappeCheck;
			/** MultiCheck: the info icon's tooltip, default "Condition based field" — frappe/public/js/frappe/form/controls/multicheck.js:169. */
			warning_title?: string;
			/** MultiCheck: a class added to the label area, for styling one option — frappe/public/js/frappe/form/controls/multicheck.js:181. */
			label_class?: string;
	  };

/**
 * The object an Attach, Attach Image or Date field can hold in `df.options`
 * instead of a string.
 *
 * `ControlAttach#set_upload_options` merges it over the options it hands
 * `frappe.ui.FileUploader` (`Object.assign(options, this.df.options)`,
 * `frappe/public/js/frappe/form/controls/attach.js:111-112`), and a web form
 * puts `{ disable_file_browser: true }` there for every Attach field
 * (`frappe/public/js/frappe/web_form/webform_script.js:102-107`).
 * `ControlDate#get_df_options` reads it as extra datepicker options
 * (`frappe/public/js/frappe/form/controls/date.js:267-282`). Open, because
 * either consumer takes any key.
 */
export interface DocFieldObjectOptions extends FrappeFileUploaderOptions {
	[option: string]: unknown;
}

/**
 * What a Link-like control takes as its query: `ControlLink#set_custom_query`
 * (`frappe/public/js/frappe/form/controls/link.js:803-858`) accepts
 *
 * - a plain object: `{ filters }`, `{ query }` (a whitelisted method path), or
 *   bare filters (:792-813);
 * - a string, the query method (:814-815);
 * - a function, called with the form's document (or the control's `doc`), the
 *   doctype and the docname (:818-822), that returns either of those (:824-843).
 *
 * The same value is what `frm.set_query` stores (`frappe/public/js/frappe/form/form.js:2038-2050`)
 * and what `df.get_query` holds. The function's first argument is `undefined`
 * in a dialog with no document.
 */
export type LinkQuery =
	| string
	| LinkQueryOptions
	| ((
			doc: FrappeDoc | ChildDoc | undefined,
			cdt: string | undefined,
			cdn: string | undefined,
	  ) => string | LinkQueryOptions | null | undefined);

/** The object form of a {@link LinkQuery}; every key is copied into the search arguments (`frappe/public/js/frappe/form/controls/link.js:822`, :839). */
export interface LinkQueryOptions {
	/** A whitelisted query method — `frappe/public/js/frappe/form/controls/link.js:810-812`, :826. */
	query?: string;
	/** Search filters, as a map or a list of filter tuples — `frappe/public/js/frappe/form/controls/link.js:807-809`, :829-830, :842. */
	filters?: Record<string, unknown> | unknown[];
	/** Turns translation of the results off — `frappe/public/js/frappe/form/controls/link.js:847-849`. */
	translate_values?: boolean;
	/**
	 * Autocomplete only: merged into the search arguments, its `undefined`
	 * values dropped (`frappe/public/js/frappe/form/controls/autocomplete.js:196-199`).
	 * Autocomplete reads nothing else but `query` and `translate_values`
	 * (:189-202); Link copies every key, `params` included, as is.
	 */
	params?: Record<string, unknown>;
	[arg: string]: unknown;
}

/**
 * Extra arguments `frappe.format` threads into a formatter.
 * `frappe/public/js/frappe/form/formatters.js:11-17` reads `inline` / `only_value`;
 * `frappe/public/js/frappe/form/formatters.js:81` reads `always_show_decimals`. The
 * bag is open — apps pass their own keys.
 *
 * COLLISION RESOLVED — `ui/form.d.ts` declared a second, longer `FormatterOptions`
 * for the same runtime bag. `model.d.ts` wins ownership because it is the lower
 * module (`ui/form.d.ts` already imports from here, not the reverse) and because
 * {@link DocFieldFormatter} — the type of `DocField.formatter` — has to name it.
 * The three keys the `ui/form` copy documented and this one did not
 * (`for_print`, `label`, `no_icon`) were folded in below, citations intact;
 * `ui/form.d.ts` now re-exports this declaration.
 */
export interface FormatterOptions {
	/** frappe/public/js/frappe/form/formatters.js:12 — suppresses `_right`'s right-aligned wrapper div. */
	inline?: boolean | 1 | 0;
	/** frappe/public/js/frappe/form/formatters.js:12, :168, :192 — return the bare value, no markup. */
	only_value?: boolean | 1 | 0;
	/** frappe/public/js/frappe/form/formatters.js:192 — Link renders as plain text rather than an anchor. */
	for_print?: boolean | 1 | 0;
	/** frappe/public/js/frappe/form/formatters.js:81 — Float keeps trailing zeros. */
	always_show_decimals?: boolean | 1 | 0;
	/** frappe/public/js/frappe/form/formatters.js:223 — overrides the Link's anchor text. */
	label?: string;
	/**
	 * Passed by `frm.get_formatted` (`frappe/public/js/frappe/form/form.js:2222`),
	 * `set_disp_area` (`frappe/public/js/frappe/form/controls/base_input.js:166`) and
	 * the side panel (`frappe/public/js/frappe/ui/side_panel.js:104`); no formatter
	 * in `formatters.js` reads it.
	 */
	no_icon?: boolean | 1 | 0;
	[key: string]: unknown;
}

/**
 * A custom `df.formatter`.
 *
 * Called as `formatter(value, df, options, doc)` —
 * `frappe/public/js/frappe/form/formatters.js:476-480`
 * (`var formatter = frappe.meta.get_docfield(doc?.doctype, df.fieldname)?.formatter
 *   || frappe.form.get_formatter(fieldtype);
 *   var formatted = formatter(value, df, options, doc);`).
 *
 * WHERE `frappe.format` finds it: since the lookup at `formatters.js:476-478` it is
 * the formatter registered on the DocType's own docfield
 * (`frappe.meta.get_docfield(doc?.doctype, df.fieldname)`), NOT `df.formatter` on
 * whatever descriptor is passed in. With no `doc`, `doc?.doctype` is `undefined`,
 * `get_docfield` yields `null`, and a custom formatter is never picked up. The
 * `Data`-family formatters (`Data`, and `Autocomplete`/`Select` through it)
 * additionally call a registered formatter with TWO arguments only,
 * `std_df.formatter(value, df)`
 * (`frappe/public/js/frappe/form/formatters.js:30`) — hence every parameter after
 * `value` is optional.
 *
 * The return type is deliberately `unknown`, NOT `string`. Frappe's own built-in
 * formatters return non-strings on common paths: `formatters.Int`
 * (`frappe/public/js/frappe/form/formatters.js:90-99`) returns
 * `_right(cint(value), options)` and `_right`
 * (`frappe/public/js/frappe/form/formatters.js:11-17`) returns the raw `value` when
 * `options.inline` is set — i.e. a `number`. `frappe.format` itself guards with
 * `if (typeof formatted == "string") formatted = frappe.dom.remove_script_and_style(formatted)`
 * (`frappe/public/js/frappe/form/formatters.js:482`), which only makes sense because
 * non-strings occur.
 * Narrow the result before inserting it into the DOM.
 */
export type DocFieldFormatter = (
	value: unknown,
	df?: DocField,
	options?: FormatterOptions,
	doc?: FrappeDoc,
) => unknown;

/**
 * A DocField — the metadata row describing one field of a DocType.
 *
 * Property list taken from `frappe/core/doctype/docfield/docfield.json` (the
 * complete DB schema, layout breaks excluded) plus every runtime-only property
 * frappe's desk JS reads or writes onto a `df`. Runtime-only properties are
 * marked with the source line that creates them.
 *
 * `fieldname` and `fieldtype` are required here because every docfield that came
 * from the server has both. Frappe also builds *synthetic* partial descriptors
 * with neither — see {@link PartialDocField}.
 */
export interface DocField {
	/* -- identity ---------------------------------------------------------- */

	fieldname: string;
	fieldtype: FieldType;
	label?: string;

	/**
	 * The DocType this field belongs to. Absent on synthetic descriptors.
	 * Used as the translation *context* argument of `__()` throughout the desk,
	 * and as the first key of {@link FrappeMetaNamespace.docfield_map}.
	 */
	parent?: string;

	/** DocField rows are themselves child rows of a DocType doc. */
	parenttype?: string;
	parentfield?: string;
	/** The DocField row's own docname (a hash). */
	name?: string;
	/** Field order within the DocType. `frappe/public/js/frappe/model/meta.js:120-126` sorts on it. */
	idx?: number;
	owner?: string;
	creation?: string;
	modified?: string;
	modified_by?: string;
	docstatus?: 0 | 1 | 2;

	/* -- type / value ------------------------------------------------------ */

	/**
	 * Meaning depends on `fieldtype`: target DocType for Link/Table/Table
	 * MultiSelect, newline-joined choices for Select, a currency-field pointer
	 * for Currency, `"URL"`/`"IBAN"` for Data, star count for Rating.
	 * May be an array — see {@link SelectOption} — and, for Attach, Attach Image
	 * and Date fields, an object — see {@link DocFieldObjectOptions}.
	 */
	options?: string | SelectOption[] | DocFieldObjectOptions;
	/** The DB column default. Read via `df["default"]` in `frappe/public/js/frappe/model/create_new.js:190-226`. */
	default?: unknown;
	/**
	 * DB type is a Select of `"" | "0".."9"`, so it arrives as a **string**, and
	 * frappe `cint()`s it (`frappe/public/js/frappe/model/meta.js:371`). But the
	 * Float formatter (`frappe/public/js/frappe/form/formatters.js:77`,
	 * `docfield.precision = precision`, where `precision` is
	 * `docfield.precision || cint(float_precision) || null` —
	 * `frappe/public/js/frappe/form/formatters.js:71-74`) writes a **number** back,
	 * or `null` when neither the field nor the system default names one. All three occur.
	 */
	precision?: string | number | null;
	length?: number;
	/**
	 * `frappe/public/js/frappe/model/meta.js:158` (`get_table_fields` skips virtual
	 * tables unless asked), `frappe/public/js/frappe/model/perm.js:241` and
	 * `:251` (a virtual field is never writable).
	 */
	is_virtual?: FrappeCheck;
	not_nullable?: FrappeCheck;
	non_negative?: FrappeCheck;
	fetch_from?: string;
	fetch_if_empty?: FrappeCheck;
	/** JSON string of link query filters. */
	link_filters?: string;
	sort_options?: FrappeCheck;

	/* -- validation / permissions ------------------------------------------ */

	reqd?: FrappeCheckLoose;
	unique?: FrappeCheck;
	set_only_once?: FrappeCheck;
	read_only?: FrappeCheckLoose;
	/** `frappe/public/js/frappe/form/grid.js:1508` → `frm.get_perm(df.permlevel, "read")`. */
	permlevel?: number;
	ignore_user_permissions?: FrappeCheck;
	ignore_xss_filter?: FrappeCheck;
	allow_on_submit?: FrappeCheck;
	allow_bulk_edit?: FrappeCheck;
	no_copy?: FrappeCheck;
	mandatory_depends_on?: string;
	read_only_depends_on?: string;
	search_index?: FrappeCheck;
	mask?: FrappeCheck;
	/**
	 * Set to `1` by the server on the fields the current user sees masked, those
	 * named in {@link DocTypeMeta.masked_fields} (`frappe/desk/form/meta.py:77-81`).
	 * New at v16.68.0; absent otherwise.
	 */
	masked?: 1;
	make_attachment_public?: FrappeCheck;

	/* -- display ----------------------------------------------------------- */

	/**
	 * See {@link FrappeCheckLoose} — frappe's grid writes real booleans here
	 * (`frappe/public/js/frappe/form/grid.js:1081`, `frappe/public/js/frappe/form/grid.js:1110`)
	 * as well as `0 | 1` (`frappe/public/js/frappe/form/grid.js:1050`).
	 */
	hidden?: FrappeCheckLoose;
	/** Set by `frappe/public/js/frappe/form/layout.js:740-741` from `depends_on`. */
	hidden_due_to_dependency?: boolean;
	depends_on?: string;
	collapsible?: FrappeCheck;
	collapsible_depends_on?: string;
	bold?: FrappeCheck;
	translatable?: FrappeCheck;
	description?: string;
	show_description_on_click?: FrappeCheck;
	documentation_url?: string;
	placeholder?: string;
	hide_border?: FrappeCheck;
	hide_days?: FrappeCheck;
	hide_seconds?: FrappeCheck;
	alignment?: "" | "Left" | "Center" | "Right";
	button_color?: "" | "Default" | "Primary" | "Info" | "Success" | "Warning" | "Danger";
	/** DB `Data`, i.e. a string like `"120px"` — not a number. */
	print_width?: string;
	/**
	 * DB `Data` (`frappe/core/doctype/docfield/docfield.json:436-446`), so from the
	 * server it is a string such as `"120px"`. But the grid and the list view treat
	 * `df.width` as a static **pixel** width and write a **number** over it:
	 * `Grid#save_column_width` (`frappe/public/js/frappe/form/grid.js:612`
	 * `df.width = width;`), `Grid#setup_user_defined_columns`
	 * (`frappe/public/js/frappe/form/grid.js:1571`
	 * `column.width = cint(row.width) || LEGACY_COLSIZE_TO_PX[row.columns];`) and
	 * `ListView#build_columns_from_fields`
	 * (`frappe/public/js/frappe/list/list_view.js:856` `if (field.width) df.width = field.width;`).
	 * Both readers `cint()` it (`Grid#get_column_width`,
	 * `frappe/public/js/frappe/form/grid.js:1544-1550`; `frappe/public/js/frappe/list/list_view.js:1857`),
	 * which is why both shapes are accepted. The grid clamps the result to 60-600px
	 * (`frappe/public/js/frappe/form/grid.js:8-9`).
	 */
	width?: string | number;
	max_height?: string;
	/**
	 * Legacy grid/list column span, DB `Int`. A value of 1..12 is an old Bootstrap
	 * span that the grid translates to pixels through its own table
	 * (`LEGACY_COLSIZE_TO_PX[df.columns]`,
	 * `frappe/public/js/frappe/form/grid.js:1547`; the table is
	 * `frappe/public/js/frappe/form/grid.js:21-34`); any other value is ignored and
	 * the width falls back to the fieldtype default. The precedence is
	 * `df.width` > `df.columns` > fieldtype default > 140px
	 * (`frappe/public/js/frappe/form/grid.js:1543-1550`). The grid no longer writes a
	 * span back onto the df — `colsize` is gone; read the pixel width with
	 * `Grid#get_column_width`.
	 */
	columns?: number;

	/* -- list / search / report -------------------------------------------- */

	in_list_view?: FrappeCheck;
	in_standard_filter?: FrappeCheck;
	in_global_search?: FrappeCheck;
	in_preview?: FrappeCheck;
	in_filter?: FrappeCheck;
	allow_in_quick_entry?: FrappeCheck;
	report_hide?: FrappeCheck;
	print_hide?: FrappeCheck;
	print_hide_if_no_value?: FrappeCheck;
	show_dashboard?: FrappeCheck;
	show_on_timeline?: FrappeCheck;
	remember_last_selected_value?: FrappeCheck;
	/**
	 * Pin the grid column. DB `Check`. Every client-side write is a number, never a
	 * boolean: the Configure Columns dialog stores `sticky: ... ? 1 : 0`
	 * (`frappe/public/js/frappe/form/grid_row.js:632`) and `cint(event.target.checked)`
	 * (`frappe/public/js/frappe/form/grid_row.js:668`) into the per-user GridView
	 * settings, which `Grid#setup_user_defined_columns` copies onto the docfield
	 * (`frappe/public/js/frappe/form/grid.js:1572` `column.sticky = row.sticky;`,
	 * `frappe/public/js/frappe/form/grid_row.js:802`). Hence `0 | 1`, not
	 * {@link FrappeCheckLoose}.
	 */
	sticky?: FrappeCheck;
	/**
	 * Include the field in the data import template. DB `Check`
	 * (`frappe/core/doctype/docfield/docfield.json:665-671`); read server-side only —
	 * no desk JS reads it.
	 */
	in_import_template?: FrappeCheck;

	/* -- legacy ------------------------------------------------------------ */

	oldfieldname?: string;
	oldfieldtype?: string;

	/* -- runtime-only (never in the DB) ------------------------------------ */

	/**
	 * Per-field render override. Assigned by
	 * `frappe.meta.set_formatter` (`frappe/public/js/frappe/model/meta.js:76-78`),
	 * `frappe.meta.set_indicator_formatter` (`frappe/public/js/frappe/model/meta.js:80-92`)
	 * and copied onto grid column dfs by `Grid#setup_visible_columns`
	 * (`frappe/public/js/frappe/form/grid.js:1518-1520`).
	 *
	 * `frappe.format` consults the formatter registered on the docfield of
	 * `doc?.doctype`, not this property on an arbitrary descriptor — see
	 * {@link DocFieldFormatter}.
	 */
	formatter?: DocFieldFormatter;

	/** Set by `frappe.format` for Dynamic Link resolution (`frappe/public/js/frappe/form/formatters.js:473`). */
	_options?: string | null;

	/** Stamped by `frappe.model.get_default_value` (`frappe/public/js/frappe/model/create_new.js:233`). */
	__default_value?: unknown;

	/**
	 * Child docfields, on a Table/Table MultiSelect df used OUTSIDE a form
	 * (dialogs, standalone grids). `Grid#setup_fields` reads
	 * `this.docfields = this.df.fields` (`frappe/public/js/frappe/form/grid.js:876`).
	 */
	fields?: DocField[];

	/**
	 * Rows for a frm-less grid. `Grid#get_data` (`frappe/public/js/frappe/form/grid.js:960-969`)
	 * falls back to `this.df.data` when `this.frm` is absent, and
	 * `frappe/public/js/frappe/form/grid.js:1223` pushes bare `{ idx, __islocal: true, ...defaults }` objects into it — which
	 * is why {@link GridDataRow} has an optional `name`.
	 */
	data?: GridDataRow[];

	/**
	 * Lazy row/option supplier. Grid calls it with no argument
	 * (`frappe/public/js/frappe/form/grid.js:1034-1035`,
	 * `frappe/public/js/frappe/form/grid_row.js:126`); MultiSelect calls it
	 * with the typed text (`frappe/public/js/frappe/form/controls/multiselect_pills.js:147-149`).
	 * May return a promise (multiselect awaits it).
	 */
	get_data?: (txt?: string) => unknown[] | PromiseLike<unknown[]>;

	/**
	 * Grid behaviour switches set by app code onto the TABLE df, never in the DB.
	 * `cannot_add_rows`: `frappe/public/js/frappe/form/grid.js:302`, `:451`, `:489`,
	 * `:824`, `:1189` and `frappe/public/js/frappe/form/grid_row.js:1399`;
	 * `cannot_delete_rows`: `frappe/public/js/frappe/form/grid.js:443` and
	 * `frappe/public/js/frappe/form/grid_row.js:1406`;
	 * `in_place_edit`: `frappe/public/js/frappe/form/grid_row.js:336`, `:369`.
	 */
	cannot_add_rows?: boolean | FrappeCheck;
	cannot_delete_rows?: boolean | FrappeCheck;
	in_place_edit?: boolean | FrappeCheck;

	/** Grid perm fallback: `frappe/public/js/frappe/form/grid.js:82` `this.control?.perm || this.frm?.perm || this.df.perm`. */
	perm?: DocPerm[];

	/*
	 * The runtime hooks below are typed `?: T | undefined`: frappe only tests
	 * them for truthiness, so an explicit `undefined` (`min_date: cond ? d :
	 * undefined`) means the same as leaving the key out, as it did when these
	 * keys fell through to the index signature.
	 */

	/**
	 * Called after the control has set its value in the model, with the
	 * control as `this` and the change event as the argument:
	 * `(me.df.change || me.df.onchange).apply(me, [e])`
	 * (`frappe/public/js/frappe/form/controls/base_control.js:246-248`). Its
	 * return value, a promise included, is what the set-value chain waits on
	 * (:245). The grid wraps it to run per row
	 * (`frappe/public/js/frappe/form/grid_row.js:1169-1175`).
	 *
	 * `e` is the jQuery `change`/`input` event when the user edited the input
	 * (`frappe/public/js/frappe/form/controls/data.js:175-185`), `null` from
	 * `set_value` (`frappe/public/js/frappe/form/controls/base_control.js:212-213`)
	 * and from a Link pick (`frappe/public/js/frappe/form/controls/link.js:296`, :374),
	 * and absent from the Code and Text Editor controls
	 * (`frappe/public/js/frappe/form/controls/code.js:99`,
	 * `frappe/public/js/frappe/form/controls/text_editor.js:384`).
	 */
	change?: ((this: BaseControl, e?: JQuery.TriggeredEvent | null) => unknown) | undefined;
	/** The same hook as {@link DocField.change}, used when `change` is unset — `frappe/public/js/frappe/form/controls/base_control.js:246-248`. */
	onchange?: ((this: BaseControl, e?: JQuery.TriggeredEvent | null) => unknown) | undefined;
	/**
	 * MultiCheck's own hook, called with no argument each time a box is ticked
	 * or cleared (`frappe/public/js/frappe/form/controls/multicheck.js:108`) and
	 * after "select all" / "deselect all" (:138). MultiCheck never calls
	 * {@link DocField.change} for a toggle.
	 */
	on_change?: (() => unknown) | undefined;
	/**
	 * The query a Link, Dynamic Link or Autocomplete field searches with, read
	 * after the control's own `get_query`
	 * (`frappe/public/js/frappe/form/controls/link.js:803-804`,
	 * `frappe/public/js/frappe/form/controls/autocomplete.js:177`). See
	 * {@link LinkQuery}.
	 *
	 * Autocomplete reads less of the object form than Link does: `query`,
	 * `params` (merged into the search arguments) and `translate_values`, and
	 * never `filters` (`frappe/public/js/frappe/form/controls/autocomplete.js:191-204`).
	 * Pass Autocomplete filters inside `params`.
	 */
	get_query?: LinkQuery | undefined;
	/**
	 * Dynamic Link: returns the doctype to link to, in place of reading the field
	 * `options` names — `frappe/public/js/frappe/form/controls/dynamic_link.js:6-7`.
	 */
	get_options?: ((control: ControlDynamicLink) => string | undefined) | undefined;
	/**
	 * Replaces `BaseControl#get_status`: called with the control
	 * (`frappe/public/js/frappe/form/controls/base_control.js:49-51`).
	 */
	get_status?: ((control: BaseControl) => DisplayStatus) | undefined;
	/** Link: hides the "Create a new …" and advanced-search rows — `frappe/public/js/frappe/form/controls/link.js:514`. Web forms set it (`frappe/public/js/frappe/web_form/webform_script.js:78`, :92). */
	only_select?: FrappeCheckLoose | undefined;
	/**
	 * Set to `true` on every web form field (`frappe/public/js/frappe/web_form/webform_script.js:61`, :77):
	 * the control then decides its status as in a dialog
	 * (`frappe/public/js/frappe/form/controls/base_control.js:56`), and so does
	 * the grid (`frappe/public/js/frappe/form/grid.js:679`). Only its truthiness
	 * is read, so {@link FrappeCheckLoose}, as on `GridDocField`.
	 */
	is_web_form?: FrappeCheckLoose | undefined;
	/** Date / Date Range: the datepicker's `minDate` — `frappe/public/js/frappe/form/controls/date.js:72`, `frappe/public/js/frappe/form/controls/date_range.js:22`. */
	min_date?: Date | undefined;
	/** Date / Date Range: the datepicker's `maxDate` — `frappe/public/js/frappe/form/controls/date.js:73`, `frappe/public/js/frappe/form/controls/date_range.js:23`. */
	max_date?: Date | undefined;
	/**
	 * Button outside a form: called on click
	 * (`frappe/public/js/frappe/form/controls/button.js:48-50`). On a form the
	 * button triggers the form event named after the field instead.
	 */
	click?: (() => unknown) | undefined;

	/**
	 * Frappe documents are open bags: Custom Fields, Property Setters and app
	 * code all add keys here. `unknown` forces a narrow at the read site.
	 */
	[key: string]: unknown;
}

/**
 * A *partial* docfield descriptor, as frappe synthesises for pseudo-columns.
 *
 * `frappe/public/js/frappe/list/list_view.js:707-713` and `:572-578` push
 * `df: { label: __("ID"), fieldname: "name" }` — no `fieldtype`, no `parent` —
 * and `build_columns_from_fields` falls back to `{ label, fieldname }`
 * (`frappe/public/js/frappe/list/list_view.js:851-854`) or `{ fieldname: "status_field" }`
 * (`frappe/public/js/frappe/list/list_view.js:845`) for a saved column whose
 * docfield is unknown.
 * `frappe/public/js/frappe/model/model.js:209` returns `{ fieldname: fieldname }`
 * from `get_std_field` when the field is unknown and `ignore` is set.
 *
 * Anything that consumes a docfield defensively (notably
 * {@link FrappeModelNamespace.is_numeric_field}) must accept this shape.
 */
export type PartialDocField = Partial<DocField> & { fieldname: string };

/* -------------------------------------------------------------------------- */
/* Documents                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Every frappe document property, all optional.
 *
 * Split out as an all-optional base so {@link FrappeDoc} can require
 * `name`/`doctype` while {@link GridDataRow} — whose rows may be bare literals —
 * can leave them optional.
 *
 * (`Omit<FrappeDoc, "name">` will not do the job: `keyof` an interface with a
 * string index signature is `string | number`, so `Omit`/`Partial` collapse it to
 * the bare index signature and throw away every named property.)
 *
 * Standard fields from `frappe/public/js/frappe/model/model.js:68-79`
 * (`std_fields_list`) and `:79` (`child_table_field_list`). The `__*` flags are
 * client-side bookkeeping, set by `model/sync.js` and `model/create_new.js`.
 *
 * The named members live on {@link FrappeDocFields}, which has no index
 * signature; this interface adds the open bag on top. The split exists so a
 * doctype registered in {@link FrappeDocTypes} can be typed WITHOUT the bag —
 * see {@link RegisteredDoc}.
 */
export interface FrappeDocBase extends FrappeDocFields {
	/** See the note on {@link DocField} — documents are open bags. */
	[fieldname: string]: unknown;
}

/**
 * The standard fields and client-side flags every frappe document can carry —
 * {@link FrappeDocBase} minus its index signature.
 *
 * Standard fields from `frappe/public/js/frappe/model/model.js:68-79`
 * (`std_fields_list`) and `:79` (`child_table_field_list`). The `__*` flags are
 * client-side bookkeeping, set by `model/sync.js` and `model/create_new.js`.
 */
export interface FrappeDocFields {
	doctype?: string;

	owner?: string;
	creation?: string;
	modified?: string;
	modified_by?: string;
	/** 0 = draft, 1 = submitted, 2 = cancelled. */
	docstatus?: 0 | 1 | 2;
	idx?: number;

	/* child-row linkage — `model/model.js:81` */
	parent?: string;
	parenttype?: string;
	parentfield?: string;

	/* std "underscore" fields — `model/model.js:68-79`. Not `_comments`: it left the
	 * list in v16.52, and list queries select it only to compute `_comment_count`,
	 * then pop it (`frappe/model/db_query.py:1318`, `frappe/model/qb_query.py:265`). */
	_user_tags?: string;
	_assign?: string;
	_liked_by?: string;

	/* client-side flags */
	/** `model/create_new.js:15` — doc exists only in the browser. */
	__islocal?: FrappeCheckLoose;
	/** `model/create_new.js:16` — dirty. */
	__unsaved?: FrappeCheckLoose;
	/** `model/model.js:557-560` — a virgin child row nobody has touched. */
	__unedited?: boolean;
	/** `model/sync.js:28` — `d.__last_sync_on = new Date();` (a `Date`, not a string). */
	__last_sync_on?: Date;
	/** `model/model.js:168`, `:176` — set when another session changed the doc. */
	__needs_refresh?: boolean;
	/** `model/create_new.js:41`. */
	__run_link_triggers?: FrappeCheckLoose;
	/** `model/create_new.js:51` — the name to save under, for `autoname: prompt`. */
	__newname?: string;
	/** `model/sync.js:38`, `:61-64` — the pre-save local name, echoed back by the server. */
	localname?: string;
	/**
	 * Server-side `onload` payload: `frappe/desk/form/load.py:421` resets it to
	 * an empty dict and `Document.set_onload` (`frappe/model/document.py:2209-2210`)
	 * fills it. Read by the form, e.g. `frappe/public/js/frappe/form/form.js:1544`.
	 * Its keys are whatever the doctype's controller put there.
	 *
	 * Typed as `object`, not `Record<string, unknown>`, so the usual
	 * `doc.__onload as MyOnload` still compiles for an `interface MyOnload`: an
	 * interface has no implicit index signature, so it is not comparable to a
	 * `Record`, but every object type is comparable to `object`.
	 */
	__onload?: object;
}

/**
 * A document as it lives in the global `locals` cache.
 */
export interface FrappeDoc extends FrappeDocBase {
	/**
	 * Always present once the doc is in `locals` —
	 * `model/sync.js:120-133` (`add_to_locals`) assigns
	 * `doc.name = frappe.model.get_new_name(doc.doctype)` before keying it, and
	 * `model/create_new.js:14` sets it at construction.
	 */
	name: string;
	doctype: string;
}

/**
 * A row of a child table, i.e. an element of `parent_doc[parentfield]`.
 *
 * `frappe.model.get_new_doc` (`model/create_new.js:21-29`) always sets
 * `parent`, `parentfield`, `parenttype` and `idx` on a row it creates.
 */
export interface ChildDoc extends FrappeDoc {
	parentfield: string;
	parenttype: string;
	idx: number;

	/**
	 * Grid selection state. Written as the **number** `0 | 1`, never a boolean —
	 * `frappe/public/js/frappe/form/grid_row.js:85`
	 * `this.doc.__checked = checked ? 1 : 0;`. Read as a truthy test in
	 * `frappe/public/js/frappe/form/grid.js:502` and `:501`.
	 */
	__checked?: FrappeCheck;

	/**
	 * Opt a row out of drag-reordering. Compared with strict `=== false`
	 * (`form/grid.js:938`, `form/grid_row.js:164`), so only the literal `false`
	 * has any effect.
	 */
	_sortable?: false;
}

/* -------------------------------------------------------------------------- */
/* The doctype registry                                                        */
/* -------------------------------------------------------------------------- */

/**
 * The name of every doctype an app has registered in the global
 * `FrappeDocTypes` interface (see `registry.d.ts`). `never` until something is
 * registered.
 */
export type DocTypeName = Extract<keyof FrappeDocTypes, string>;

/**
 * The fields an app registered for `DT`, as written in `FrappeDocTypes`.
 * `{}` for a doctype that is not registered.
 */
export type DocTypeFields<DT extends string> = DT extends DocTypeName ? FrappeDocTypes[DT] : {};

/**
 * Flattens an intersection into one anonymous object type. That is not only
 * cosmetic: an anonymous object type is assignable to an index signature
 * (`FrappeDoc`'s `[fieldname: string]: unknown`) when all its properties are,
 * whereas an interface never is. It is what lets a registered document flow
 * into every API that takes a plain {@link FrappeDoc}.
 */
type Flatten<T> = { [K in keyof T]: T[K] };

/**
 * The document type of a REGISTERED doctype: the standard fields of
 * {@link FrappeDocFields}, the fields the app listed in `FrappeDocTypes`, and a
 * guaranteed `name` plus `doctype` — the same two {@link FrappeDoc} requires,
 * with `doctype` narrowed to the literal name.
 *
 * Deliberately WITHOUT `FrappeDoc`'s index signature: a key that is in neither
 * list is a compile error, which is the point of registering. A registered
 * field that shares a name with a standard one (a child row's `parenttype`,
 * typically) replaces the standard declaration rather than intersecting with
 * it.
 *
 * WHY `extends infer Fields`: the entry is bound to `Fields` so that the
 * intersection is only built once `DT` is a concrete name. Intersecting the
 * generic `FrappeDocTypes[DT]` directly makes TypeScript (5.8 and 7 alike)
 * resolve the registry's property types while it is still resolving this
 * alias; when the registry's FIRST entry has a field that leads back here — a
 * `FrappeChildRow<…>` through {@link ChildRowOf}, or a `frappe.Doc<…>` through
 * {@link DocOf} — that fails as TS2456 ("circularly references itself") on this
 * alias and TS2502 on the field. Deferring here fixes every such path at once,
 * so {@link ChildRowOf} can stay built on this type. As the checked type of the
 * conditional, `DT` keeps `Form<DT>` covariant (see {@link DocOf}).
 */
export type RegisteredDoc<DT extends DocTypeName> = FrappeDocTypes[DT] extends infer Fields
	? Flatten<Omit<FrappeDocFields, "name" | "doctype" | keyof Fields> & Fields & { name: string; doctype: DT }>
	: never;

/**
 * The document type for doctype `DT`: {@link RegisteredDoc} when `DT` is
 * registered in `FrappeDocTypes`, otherwise the open {@link FrappeDoc}. The
 * wide `string` (an unknown doctype at compile time) is never a registered
 * name, so it is always `FrappeDoc`.
 *
 * Distributes over a union: `DocOf<"A" | "B">` is `DocOf<"A"> | DocOf<"B">`.
 *
 * `DT` appears only as the CHECKED type of the conditional, never in its
 * `extends` clause. That is load-bearing: TypeScript relates two
 * instantiations of a conditional type only when their `extends` clauses are
 * identical, so a `DT` there (a `string extends DT ? …` guard, say) makes every
 * type that holds a `DocOf<DT>` — `Form<DT>` above all — invariant in `DT`, and
 * `Form<"ToDo">` stops being assignable to `Form`. The same holds for the other
 * conditional types below.
 */
export type DocOf<DT extends string> = DT extends DocTypeName
	? RegisteredDoc<DT>
	: FrappeDoc;

/**
 * The data fieldnames of `DT` — the keys of {@link DocOf}`<DT>` — or `string`
 * when `DT` is not registered (any fieldname may exist).
 */
export type DocFieldName<DT extends string> = DT extends DocTypeName
	? Extract<keyof RegisteredDoc<DT>, string>
	: string;

/**
 * The value type of field `F` on `DT`'s document — `unknown` when `DT` is not
 * registered, or `F` is not one of its fields.
 */
export type DocFieldValue<DT extends string, F extends string> = DT extends DocTypeName
	? F extends keyof RegisteredDoc<DT>
		? RegisteredDoc<DT>[F]
		: unknown
	: unknown;

/**
 * The fieldnames {@link import("./ui/form").Form.set_value} accepts on a form of
 * registered doctype(s) `DT`: the fields the app listed in `FrappeDocTypes` —
 * never the standard ones from {@link FrappeDocFields}.
 *
 * `set_value` looks every fieldname up in the form's `fields_dict`
 * (`frappe/public/js/frappe/form/form.js:2081`), which holds only the layout's
 * meta fields (`frappe/public/js/frappe/form/form.js:297`,
 * `frappe/public/js/frappe/form/layout.js:245`); a miss msgprints and throws
 * `frm.set_value: '<field>' does not exist in the form`
 * (`frappe/public/js/frappe/form/form.js:2125-2127`). `name`, `owner`,
 * `docstatus`, `idx`, the child-row linkage and the `__*` client flags are
 * never docfields, so none of them can be set this way.
 *
 * NOT distributive: for a union `DT` (a child table with several parents) it is
 * the fields EVERY member has, since the form may be any one of them.
 */
export type FormFieldName<DT extends DocTypeName> = Exclude<
	Extract<keyof FrappeDocTypes[DT], string>,
	keyof FrappeDocFields
>;

/**
 * The argument list of {@link import("./ui/form").Form.set_value} for a form of
 * doctype `DT` (frappe/public/js/frappe/form/form.js:2078-2142).
 *
 * - When `DT` is NOT registered (the default `string`, or any doctype missing
 *   from `FrappeDocTypes`), it is the open signature: a fieldname or a
 *   `{fieldname: value}` map, and any value.
 * - When every member of `DT` is registered, it is one field from
 *   {@link FormFieldName} with a value of that field's type — or a map of such
 *   fields, with no second argument (the object form ignores it, :2082-2091).
 *   For a union `DT` a field's value may be of any member's type for it.
 *
 * A Table field also takes partial rows; see {@link import("./ui/form").FormSetValueInput}.
 *
 * WHY A REST TUPLE AND NOT OVERLOADS: `set_value<F extends …DT…>(field: F, …)`
 * puts `DT` in a type-parameter constraint, and TypeScript 5.x then measures
 * `Form` as INVARIANT in `DT` — `Form<"ToDo">` stops being assignable to the
 * plain `Form` every other API takes. As the checked type of a conditional,
 * `DT` keeps `Form` covariant on 5.8 and 7 alike (see {@link DocOf}).
 */
export type FormSetValueArgs<DT extends string> = [DT] extends [DocTypeName]
	? RegisteredFormSetValueArgs<Extract<DT, DocTypeName>>
	: [
			field: string | Record<string, unknown>,
			value?: unknown,
			if_missing?: boolean,
			skip_dirty_trigger?: boolean,
		];

/** {@link FormSetValueArgs} for registered doctype(s) `DT`. */
type RegisteredFormSetValueArgs<DT extends DocTypeName> =
	| {
			[F in FormFieldName<DT>]: [
				field: F,
				value: import("./ui/form").FormSetValueInput<FrappeDocTypes[DT][F]>,
				if_missing?: boolean,
				skip_dirty_trigger?: boolean,
			];
	  }[FormFieldName<DT>]
	| [
			values: {
				[F in FormFieldName<DT>]?: import("./ui/form").FormSetValueInput<FrappeDocTypes[DT][F]>;
			},
			value?: undefined,
			if_missing?: boolean,
			skip_dirty_trigger?: boolean,
	  ];

/**
 * A row of a registered child doctype `DT` as it sits in its parent's Table
 * field — what to write for a Table field in `FrappeDocTypes`, through the
 * global alias `FrappeChildRow<DT>` (`items: FrappeChildRow<"Sales Order Item">[]`).
 *
 * {@link RegisteredDoc} plus the guarantees every row carries: frappe stores
 * the standard fields (`frappe/public/js/frappe/model/model.js:68-79`) and the
 * child-row linkage (`:79`) on each row, and `frappe.model.get_new_doc` sets
 * `parent`, `parentfield`, `parenttype` and `idx` on a row it creates
 * (`frappe/public/js/frappe/model/create_new.js:21-29`) — the same four
 * {@link ChildDoc} requires, so a row is assignable to it. `parenttype` keeps
 * the registry's literal parent name(s) when the entry declares them.
 */
export type ChildRowOf<DT extends DocTypeName> = Flatten<
	Omit<RegisteredDoc<DT>, "idx" | "parent" | "parentfield" | "parenttype"> & {
		idx: number;
		parent: string;
		parentfield: string;
		parenttype: FrappeDocTypes[DT] extends { parenttype: infer P extends string } ? P : string;
	}
>;

/**
 * The doctype whose FORM a handler registered for `DT` runs on.
 *
 * Child-table events — a child field's change, `<table>_add`,
 * `<table>_remove`, `form_render` — are registered on the CHILD doctype
 * (`frappe.ui.form.on("Sales Order Item", …)`) but frappe calls them with the
 * PARENT's form: `ScriptManager#trigger` always passes `me.frm`
 * (`frappe/public/js/frappe/form/script_manager.js:109`), and the grid fires
 * them through the parent's script manager with the child doctype as `cdt`
 * (`frappe/public/js/frappe/form/grid.js:1208`,
 * `frappe/public/js/frappe/form/grid_row.js:102-115`,
 * `frappe/public/js/frappe/form/form.js:379`).
 *
 * A registry entry says it is a child table by declaring `parenttype` — the
 * standard field every child row carries (`frappe/public/js/frappe/model/model.js:81`)
 * — as the literal name(s) of its parent doctype(s). This resolves to those
 * names; for anything else it is `DT` itself.
 */
export type FormDocTypeOf<DT extends string> = DT extends DocTypeName
	? FrappeDocTypes[DT] extends { parenttype: infer P extends string }
		? P
		: DT
	: DT;

/**
 * An element of `Grid#data` / the `doc` of a `GridRow`.
 *
 * **`name` and `idx` are optional on purpose.** For a grid bound to a form the
 * rows are real {@link ChildDoc}s and both are set, but for a frm-less grid the
 * rows come from `df.data`, and `frappe/public/js/frappe/form/grid.js:1223`
 * pushes `{ idx: row_idx, __islocal: true, ...defaults }` — no `name` at all.
 * That is exactly why both frappe and its consumers backfill with
 * `if (d.name === undefined) d.name = ...`. Declaring `name: string` here would
 * make that guard a TS2367 "no overlap" error while still being wrong at runtime.
 *
 * Once backfilled, narrow with {@link NamedGridDataRow}.
 */
export interface GridDataRow extends FrappeDocBase {
	name?: string;
	/**
	 * Also optional: only a form-bound grid guarantees a `doctype` on its rows.
	 * `form/grid.js:1223` pushes `{ idx, __islocal: true, ...defaults }`.
	 */
	doctype?: string;
	idx?: number;
	__checked?: FrappeCheck;
	_sortable?: false;
}

/**
 * A {@link GridDataRow} after `name`/`idx` have been backfilled — the shape you
 * can safely use as a `Map`/`Record` key or hand to a `getRowId`.
 */
export type NamedGridDataRow = GridDataRow & { name: string; idx: number };

/* -------------------------------------------------------------------------- */
/* DocPerm / DocType child rows                                                */
/* -------------------------------------------------------------------------- */

/** `frappe/core/doctype/docperm/docperm.json`. */
export interface DocPerm {
	role?: string;
	if_owner?: FrappeCheck;
	permlevel?: number;
	read?: FrappeCheck;
	write?: FrappeCheck;
	create?: FrappeCheck;
	delete?: FrappeCheck;
	submit?: FrappeCheck;
	cancel?: FrappeCheck;
	amend?: FrappeCheck;
	report?: FrappeCheck;
	export?: FrappeCheck;
	import?: FrappeCheck;
	share?: FrappeCheck;
	print?: FrappeCheck;
	email?: FrappeCheck;
	select?: FrappeCheck;
	mask?: FrappeCheck;
	[key: string]: unknown;
}

/**
 * One entry of the **evaluated, per-permlevel** permission array that
 * `frappe.perm.get_perm()` returns — NOT a stored DocPerm row (for that see
 * {@link DocPerm}). It is what `frm.perm`, `BaseControl#perm` and `Grid#perm`
 * hold.
 *
 * Source: `frappe/public/js/frappe/model/perm.js:78-157` (`_get_perm`) and
 * `frappe/public/js/frappe/model/perm.js:159-196` (`get_role_permissions`). The
 * array is indexed by permlevel; both seed it with
 * `[{ read: 0, permlevel: 0, rights_without_if_owner: new Set() }]`
 * (`frappe/public/js/frappe/model/perm.js:82`, `:168`) and
 * `get_role_permissions` adds a `{ permlevel }` entry per further permlevel
 * (`frappe/public/js/frappe/model/perm.js:173`), so **every property except
 * `permlevel` can be missing**. The array can also be SPARSE: with DocPerm rows
 * at permlevels 0 and 2 only, index 1 is a hole. The "fill gaps with empty
 * object" `perm.map((p) => p || {})` (`frappe/public/js/frappe/model/perm.js:194`)
 * does not fill it — `Array.prototype.map` skips holes — so frappe itself guards
 * `perm[df.permlevel]` (`frappe/public/js/frappe/model/perm.js:246-250`) and
 * `noUncheckedIndexedAccess` will (correctly) make an indexed read optional.
 *
 * Without the DocType meta loaded, `_get_perm` returns only the seed, with `read`
 * taken from `frappe.boot.user.all_read` and, only when no `doc` is passed,
 * `select`/`write`/`delete`/`submit`/`cancel`/`create` taken from the other
 * `frappe.boot.user` lists (`frappe/public/js/frappe/model/perm.js:88-107`);
 * `get_perm` then refuses to cache that degraded result
 * (`frappe/public/js/frappe/model/perm.js:69-73`).
 *
 * The right names come from `frappe.perm.get_rights(doctype)`
 * (`frappe/public/js/frappe/model/perm.js:43-48`) = the 14 fixed rights at
 * `frappe/public/js/frappe/model/perm.js:20-35` PLUS any custom ptypes from
 * `frappe.boot.doctype_ptype_map` (the Permission Type doctype). That
 * extensibility is why the index signature is open rather than a closed union of
 * keys.
 *
 * `rights_without_if_owner` is the odd one out: it is a real `Set<string>`
 * (`frappe/public/js/frappe/model/perm.js:82`, `:168`, `:176`), present only at
 * permlevel 0, and read, unguarded, at `frappe/public/js/frappe/model/perm.js:124`
 * and `frappe/public/js/frappe/model/perm.js:226`. It is included in the index
 * signature's value union so the two declarations stay compatible.
 *
 * SEAM NOTE — this type is imported by `ui/form.d.ts` (`Form#perm`,
 * `BaseControl#perm`) and by `deep-modules.d.ts` (`Grid#perm`), which both used
 * to spell it locally.
 */
export interface Permission {
	/**
	 * `frappe/public/js/frappe/model/perm.js:82`, `:173` — present on every entry
	 * that exists (the array index it sits at); an index with no DocPerm row has no
	 * entry at all, see above.
	 */
	permlevel: number;
	/** `frappe/public/js/frappe/model/perm.js:82` — the one right the seed entry guarantees a slot for. */
	read?: FrappeCheck;
	write?: FrappeCheck;
	create?: FrappeCheck;
	delete?: FrappeCheck;
	submit?: FrappeCheck;
	cancel?: FrappeCheck;
	amend?: FrappeCheck;
	report?: FrappeCheck;
	import?: FrappeCheck;
	export?: FrappeCheck;
	print?: FrappeCheck;
	email?: FrappeCheck;
	share?: FrappeCheck;
	select?: FrappeCheck;
	/**
	 * Permlevel 0 only (`frappe/public/js/frappe/model/perm.js:175-177`). The rights
	 * granted by a role whose DocPerm row does NOT have `if_owner` set; consulted at
	 * `frappe/public/js/frappe/model/perm.js:124` and
	 * `frappe/public/js/frappe/model/perm.js:226` to decide whether ownership narrows
	 * the permission.
	 */
	rights_without_if_owner?: Set<string>;
	/** Custom permission types from the Permission Type doctype (`frappe/public/js/frappe/model/perm.js:44-47`). */
	[right: string]: FrappeCheck | number | Set<string> | undefined;
}

/**
 * What `frappe.get_indicator(doc, doctype, show_workflow_state)` returns:
 * `[label, colour]` or `[label, colour, filter]`, where `filter` is a
 * `"fieldname,operator,value"` triple string the list view turns into a filter.
 *
 * Source: `frappe/public/js/frappe/model/indicator.js:26-124` — every explicit
 * `return` is one of these two shapes: `:28` is the two-element unsaved case, and
 * the rest are three-element (`:67` workflow state, `:73` draft, `:78` cancelled,
 * `:85` document state, `:95` submitted, `:100-104` status, `:110`/`:112`
 * enabled, `:119`/`:121` disabled). The one exception is `:90`, which passes
 * through whatever the doctype's `listview_settings.get_indicator` returned. The
 * colours are not a closed set either: `:56-65` maps a workflow state's style to
 * `green`/`orange`/`red`/`blue`/`black`/`light-blue` (else `gray`), `:84` slugs a
 * DocType State's colour, and `:102` calls `frappe.utils.guess_colour`.
 *
 * The function has no final `return`, so when no rule matches the result is
 * `undefined` — not `null`.
 *
 * SEAM NOTE — `core.d.ts` had this inline on
 * `FrappeListViewSettings.get_indicator` and `views.d.ts` imported the name from
 * here; declared once, here, and imported by both.
 */
export type IndicatorTuple =
	| [label: string, color: FrappeIndicator]
	| [label: string, color: FrappeIndicator, filter: string];

/** `frappe/core/doctype/doctype_link/doctype_link.json`. */
export interface DocTypeLink {
	link_doctype?: string;
	link_fieldname?: string;
	group?: string;
	hidden?: FrappeCheck;
	custom?: FrappeCheck;
	parent_doctype?: string;
	is_child_table?: FrappeCheck;
	table_fieldname?: string;
	[key: string]: unknown;
}

/** `frappe/core/doctype/doctype_action/doctype_action.json`. */
export interface DocTypeAction {
	label?: string;
	group?: string;
	action_type?: "Server Action" | "Route" | (string & {});
	action?: string;
	hidden?: FrappeCheck;
	custom?: FrappeCheck;
	[key: string]: unknown;
}

/** `frappe/core/doctype/doctype_state/doctype_state.json`. */
export interface DocTypeState {
	title?: string;
	color?: string;
	custom?: FrappeCheck;
	[key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* DocType meta                                                                */
/* -------------------------------------------------------------------------- */

/**
 * The `__dashboard` payload (`frappe/desk/form/meta.py:247` →
 * `Meta.get_dashboard_data()`), consumed by
 * `frappe/public/js/frappe/form/dashboard.js:249`.
 * The server builds it from each DocType's `<doctype>_dashboard.py`, so the
 * shape is app-defined; only the keys frappe's own dashboard reads are named.
 */
export interface DocTypeDashboardData {
	fieldname?: string;
	non_standard_fieldnames?: Record<string, string>;
	internal_links?: Record<string, string | string[]>;
	transactions?: Array<{ label?: string; items?: string[]; [key: string]: unknown }>;
	[key: string]: unknown;
}

/**
 * A DocType's meta — the DocType document itself, plus the `__*` "sugar" the
 * desk endpoint bolts on.
 *
 * This is what `frappe.get_meta(doctype)` and `locals.DocType[doctype]` return.
 * DB properties are from `frappe/core/doctype/doctype/doctype.json`; the `__*`
 * properties are `ASSET_KEYS` in `frappe/desk/form/meta.py:13-29`, populated by
 * `FormMeta.load_assets()` (`frappe/desk/form/meta.py:55-68`) and serialised by
 * `FormMeta.as_dict()` (`frappe/desk/form/meta.py:70-83`).
 */
export interface DocTypeMeta extends FrappeDoc {
	name: string;
	doctype: string;

	module?: string;
	/** The DocType's own fields. Frappe reads it defensively (`frappe/public/js/frappe/model/model.js:720`
	 * `frappe.get_meta(doctype).fields || []`), so treat an absent value as `[]`. */
	fields: DocField[];
	permissions?: DocPerm[];
	links?: DocTypeLink[];
	actions?: DocTypeAction[];
	states?: DocTypeState[];

	/* -- behaviour flags --------------------------------------------------- */
	is_submittable?: FrappeCheck;
	/** `model/model.js:396` — this DocType is a child table. */
	istable?: FrappeCheck;
	/** `model/model.js:450` — single doctype. */
	issingle?: FrappeCheck;
	/**
	 * Whether rows are editable inline in the grid.
	 * `frappe/public/js/frappe/form/grid.js:90`
	 * `return !this.meta || !!this.meta.editable_grid;`
	 */
	editable_grid?: FrappeCheck;
	quick_entry?: FrappeCheck;
	track_changes?: FrappeCheck;
	track_seen?: FrappeCheck;
	track_views?: FrappeCheck;
	custom?: FrappeCheck;
	beta?: FrappeCheck;
	/**
	 * Marks the DocType as deprecated: still works, but the list view badges it
	 * (`frappe/public/js/frappe/list/base_list.js:203-204`) and the form sidebar warns
	 * (`frappe/public/js/frappe/form/templates/form_sidebar.html:47`). Never set on a
	 * child table (`depends_on: eval:!doc.istable`).
	 * `frappe/core/doctype/doctype/doctype.json:215-222`.
	 */
	deprecated?: FrappeCheck;
	read_only?: FrappeCheck;
	in_create?: FrappeCheck;
	/** `model/model.js:406`. */
	is_tree?: FrappeCheck;
	is_virtual?: FrappeCheck;
	/** `model/model.js:874` — enables the Calendar and Gantt default views. */
	is_calendar_and_gantt?: FrappeCheck;
	allow_copy?: FrappeCheck;
	allow_rename?: FrappeCheck;
	/** `model/model.js:415` — gates `frappe.model.can_import`. */
	allow_import?: FrappeCheck;
	allow_events_in_timeline?: FrappeCheck;
	allow_auto_repeat?: FrappeCheck;
	allow_guest_to_view?: FrappeCheck;
	has_web_view?: FrappeCheck;
	hide_toolbar?: FrappeCheck;
	index_web_pages_for_search?: FrappeCheck;
	show_preview_popup?: FrappeCheck;
	show_name_in_global_search?: FrappeCheck;
	show_title_field_in_link?: FrappeCheck;
	translated_doctype?: FrappeCheck;
	make_attachments_public?: FrappeCheck;
	protect_attached_files?: FrappeCheck;
	queue_in_background?: FrappeCheck;
	force_re_route_to_default_view?: FrappeCheck;
	email_append_to?: FrappeCheck;
	/** DocType-level bulk-edit switch (distinct from the DocField one). */
	allow_bulk_edit?: FrappeCheck;

	/* -- naming / titles --------------------------------------------------- */
	/** `model/create_new.js:48-50` parses `"field:<fieldname>"` and `"prompt"`. */
	autoname?: string;
	naming_rule?:
		| ""
		| "Set by user"
		| "Autoincrement"
		| "By fieldname"
		| 'By "Naming Series" field'
		| "Expression"
		| (string & {});
	/** `model/model.js:670` — `frappe.model.get_doc_title` prefers this field. */
	title_field?: string;
	image_field?: string;
	timeline_field?: string;
	subject_field?: string;
	sender_field?: string;
	sender_name_field?: string;
	recipient_account_field?: string;
	is_published_field?: string;
	website_search_field?: string;
	search_fields?: string;
	sort_field?: string;
	sort_order?: "ASC" | "DESC";
	default_view?: string;
	default_print_format?: string;
	default_email_template?: string;
	restrict_to_domain?: string;

	/* -- grid / list sizing ------------------------------------------------ */
	/** DocType-level page size for grids; `DocField` itself ships `grid_page_length: 50`. */
	grid_page_length?: number;
	/** Row count above which the grid shows its search row. */
	rows_threshold_for_grid_search?: number;
	max_attachments?: number;

	/* -- misc DB ----------------------------------------------------------- */
	description?: string;
	document_type?: "" | "Document" | "Setup" | "System" | "Other" | (string & {});
	engine?: "InnoDB" | "MyISAM";
	row_format?: "Dynamic" | "Compressed";
	icon?: string;
	color?: string;
	route?: string;
	nsm_parent_field?: string;
	documentation?: string;
	migration_hash?: string;
	field_order?: string[];

	/* -- server-injected sugar (frappe/desk/form/meta.py:13-29) ------------ */

	/** Form client script; `new Function(...)`'d by `frappe/public/js/frappe/form/script_manager.js:182`. */
	__js?: string | null;
	__css?: string | null;
	/**
	 * List client script. `init_doctype` `new Function(...)`s `__list_js`,
	 * `__calendar_js`, `__tree_js`, `__kanban_js` and then `__custom_list_js`, in
	 * that order, so a Client Script can override any standard view definition
	 * (`frappe/public/js/frappe/model/model.js:257-267`).
	 */
	__list_js?: string | null;
	__calendar_js?: string | null;
	__tree_js?: string | null;
	/**
	 * Kanban view script, from `<doctype>_kanban.js`
	 * (`frappe/desk/form/meta.py:105`) and the `doctype_kanban_js` hook
	 * (`frappe/desk/form/meta.py:115`); in `ASSET_KEYS` at
	 * `frappe/desk/form/meta.py:17` and run by `init_doctype`
	 * (`frappe/public/js/frappe/model/model.js:261-265`).
	 */
	__kanban_js?: string | null;
	/** Client Script doctype content, `frappe/desk/form/meta.py:184-185`. */
	__custom_js?: string | null;
	__custom_list_js?: string | null;
	/** `Print Format` docs, synced into `locals[":Print Format"]` by `frappe/public/js/frappe/model/sync.js:48-59`. */
	__print_formats?: FrappeDoc[] | null;
	/** Workflow + Workflow State docs; `model/meta.js:24` feeds them to `frappe.model.sync`. */
	__workflow_docs?: FrappeDoc[] | null;
	/**
	 * `fieldname -> HTML template` for grid row templates, from a module's
	 * `form_grid_templates` (`frappe/desk/form/meta.py:235-244`). Read by the Grid constructor:
	 * `frappe/public/js/frappe/form/grid.js:70-74`.
	 */
	__form_grid_templates?: Record<string, string> | null;
	__listview_template?: string | null;
	__dashboard?: DocTypeDashboardData | null;
	__kanban_column_fields?: string[] | null;
	/** `name -> HTML`, merged into `frappe.templates` by `frappe/public/js/frappe/model/model.js:269-271`. */
	__templates?: Record<string, string> | null;
	/** `frappe/desk/form/meta.py:68`. */
	__assets_loaded?: boolean;
	/**
	 * Fieldnames the current user may not see, computed per-user
	 * (`frappe/desk/form/meta.py:78`). `frappe.format` substitutes a plain Data
	 * formatter for these (`frappe/public/js/frappe/form/formatters.js:460-466`).
	 */
	masked_fields?: string[];

	[key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* locals                                                                      */
/* -------------------------------------------------------------------------- */

/** One doctype's slice of `locals`: `docname -> doc`. */
export type LocalsDocStore = Record<string, FrappeDoc>;

/**
 * The global `locals` document cache.
 *
 * Bootstrapped by `frappe/public/js/frappe/provide.js:21` (`frappe.provide("locals")`)
 * and `:34` (`frappe.provide("locals.DocType")`), populated by
 * `frappe.model.add_to_locals` (`model/sync.js:120-154`).
 *
 * Two key conventions:
 * - `locals["Task"]["TASK-0001"]` — a real document.
 * - `locals[":Print Settings"]`, `locals[":Print Format"]`, `locals[":User"]` — the
 *   leading colon marks partial docs shipped in `frappe.boot`
 *   (`model/sync.js:48-59`, `model/model.js:493`, `model/create_new.js:240`).
 *
 * The inner records are typed WITHOUT `| undefined`: with `strict` (but not
 * `noUncheckedIndexedAccess`) that matches how frappe's own code reads them after
 * its `locals[dt] && locals[dt][dn]` guard. Missing keys really are `undefined` at
 * runtime — guard before dereferencing, exactly as `model/model.js:474` does.
 */
export interface Locals {
	/** Always provided at boot; holds every loaded {@link DocTypeMeta}. */
	DocType: Record<string, DocTypeMeta>;
	[doctype: string]: LocalsDocStore | undefined;
}

/* -------------------------------------------------------------------------- */
/* docinfo                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * One row of a {@link DocInfo} list: a bare query result row (`frappe.get_all`,
 * or SQL for communications), not a loaded document. It carries only the columns
 * the server selected and has NO `doctype` key, which is why it is not a
 * {@link FrappeDoc}. Attachments, comments, versions, shares, view logs and
 * milestones are `get_all` rows (`frappe/desk/form/load.py:156-160`, `:181-188`,
 * `:192-205`, `:246-252`, `:423-430`; `frappe/share.py:176-180`) — comments by
 * way of `get_document_comments` (`frappe/core/doctype/comment/comment.py:224`).
 */
export interface DocInfoRow {
	name?: string;
	[key: string]: unknown;
}

/**
 * One entry of `docinfo.assignments`: a ToDo selected as
 * `name, allocated_to as owner, description, status`
 * (`frappe/desk/form/load.py:407-417`). `owner` is the ASSIGNEE, not the ToDo's
 * creator; `frappe/public/js/frappe/form/form.js:2568` maps it to a user list.
 */
export interface DocInfoAssignment {
	name: string;
	owner: string;
	description?: string | null;
	status?: string;
	[key: string]: unknown;
}

/**
 * The sidebar/timeline payload that rides alongside a `getdoc` response.
 *
 * Keys from `frappe/desk/form/load.py` `get_docinfo()`
 * (`frappe/desk/form/load.py:95-142`). Every list element is a DB row whose
 * columns vary by installed app, so they are left `unknown`-ish records
 * ({@link DocInfoRow}) rather than invented shapes.
 */
export interface DocInfo {
	doctype: string;
	name: string;
	attachments?: DocInfoRow[];
	comments?: DocInfoRow[];
	communications?: DocInfoRow[];
	automated_messages?: DocInfoRow[];
	versions?: DocInfoRow[];
	assignments?: DocInfoAssignment[];
	permissions?: Record<string, unknown>;
	/** The DocShare rows (`frappe/desk/form/load.py:128`). */
	shared?: DocInfoRow[];
	/** "Shared" / "Unshared" comments (`frappe/desk/form/load.py:167-168`). New at v16.68.0. */
	share_logs?: DocInfoRow[];
	/** "Tag" / "Tag Removed" comments (`frappe/desk/form/load.py:175-176`). New at v16.68.0. */
	tag_logs?: DocInfoRow[];
	/**
	 * The stored colours of the document's tags; `{}` without tags
	 * (`frappe/desk/form/load.py:134-135`). New at v16.68.0.
	 */
	tag_colors?: Record<string, string>;
	views?: DocInfoRow[];
	additional_timeline_content?: unknown[];
	milestones?: DocInfoRow[];
	is_document_followed?: boolean;
	tags?: string;
	document_email?: string | null;
	/** Merged into `frappe.boot.user_info` by `frappe/public/js/frappe/model/sync.js:114`. */
	user_info?: Record<string, unknown>;
	[key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* frappe.model                                                                */
/* -------------------------------------------------------------------------- */

/** Argument accepted wherever frappe takes "a fieldtype or a docfield". */
export type FieldTypeLike = string | { fieldtype?: string | null } | null | undefined;

/** Filters accepted by `frappe.utils.filter_dict` (`frappe/public/js/frappe/model/model.js:495`). */
export type ModelFilters = Record<string, unknown> | Array<[string, string, unknown]>;

/** Signature of a `frappe.model.on` trigger (`frappe/public/js/frappe/model/model.js:592-621`). */
export type ModelTrigger = (
	fieldname: string,
	value: unknown,
	doc: FrappeDoc,
	skip_dirty_trigger?: boolean,
) => void | PromiseLike<unknown>;

/**
 * `frappe.model.user_settings` — a doctype-keyed cache that ALSO carries methods.
 *
 * `frappe/public/js/frappe/model/user_settings.js:1-50`. The doctype entries are
 * whatever `getdoctype` shipped, JSON-parsed
 * (`frappe/public/js/frappe/model/model.js:240`), or what the last `update`
 * stored (`frappe/public/js/frappe/model/user_settings.js:46`
 * `frappe.model.user_settings[doctype] = r.message;`), plus an `updated_on`
 * timestamp stamped by `frappe/public/js/frappe/model/model.js:241`. The value
 * shape is app-defined — `GridView`, `last_view`, `List`, `Report`, … — so it
 * stays `unknown`.
 */
export interface FrappeModelUserSettings {
	/** Fetches (does not cache) the settings for a doctype. */
	get(doctype: string): Promise<Record<string, unknown>>;
	/** Merges `value` under `key`, saves only if it actually changed. */
	save(doctype: string, key: string, value: unknown): Promise<unknown>;
	remove(doctype: string, key: string): Promise<unknown>;
	update(doctype: string, user_settings: Record<string, unknown>): Promise<unknown>;
	/** `frappe.model.user_settings[doctype]` — see the interface note. */
	[doctype: string]: unknown;
}

/**
 * Options for `frappe.model.open_mapped_doc`
 * (`frappe/public/js/frappe/model/create_new.js:361-409`).
 * `frm` is a `frappe.ui.form.Form`, declared in the `frappe-ui-form` group.
 */
export interface OpenMappedDocOptions {
	method: string;
	/** Anything with `.doc` and `.get_selected()`; typed loosely to avoid a cycle. */
	frm?: { doc: FrappeDoc; get_selected(): unknown } | null;
	source_name?: string | null;
	args?: Record<string, unknown> | null;
	freeze_message?: string;
	run_link_triggers?: boolean;
	[key: string]: unknown;
}

/**
 * A guard registered with `frappe.model.add_mapped_doc_guard`: called as
 * `guard(mapped_doc, opts)` after the server has built the mapped document and
 * before it is synced into `locals` and opened. A falsy (awaited) result stops the
 * document from opening.
 *
 * Source: the contract comment at
 * `frappe/public/js/frappe/model/create_new.js:335` (`fn(mapped_doc, opts) ->
 * boolean | Promise<boolean>; false blocks opening the doc`) and the call
 * `await guard(mapped_doc, opts)` at `frappe/public/js/frappe/model/create_new.js:350`.
 * `mapped_doc` is the `frappe.model.mapper.make_mapped_doc` response
 * (`frappe/public/js/frappe/model/create_new.js:396`), which `open_mapped_doc`
 * then reads `doctype` and `name` from (`:398`, `:400`). Only truthiness is
 * tested, but the declared return is `boolean` so a guard that forgets to
 * `return` — which silently blocks every mapped doc — fails to compile.
 */
export type MappedDocGuard = (
	mapped_doc: FrappeDoc,
	opts: OpenMappedDocOptions,
) => boolean | PromiseLike<boolean>;

/**
 * `frappe.model` — the document/metadata layer.
 *
 * Assembled from four files that all `$.extend`/`Object.assign` onto the same
 * namespace: `model/model.js`, `model/sync.js`, `model/create_new.js`,
 * `model/user_settings.js`.
 *
 * ### On the return type of the ajax-backed methods
 * `with_doctype`, `with_doc`, `set_value` and friends return either a real
 * `Promise` or the jqXHR that `frappe.call` returns (`frappe/public/js/frappe/request.js:31`
 * → `$.ajax`). jQuery 3's jqXHR is Promises/A+ compatible (`.then`, `.catch`,
 * `await`), so they are declared as `Promise<…>`; do not rely on `Promise`-only
 * statics such as `Promise.resolve(x) === x`.
 */
export interface FrappeModelNamespace {
	/* -- fieldtype tables (model/model.js:7-146) --------------------------- */

	/**
	 * Fieldtypes a user can pick in the DocType form. NOT the full enum — the
	 * layout breaks and `Fold` are absent. `model/model.js:7-49`.
	 */
	all_fieldtypes: string[];
	/** Fieldtypes that hold no scalar value. `model/model.js:51-64`. */
	no_value_type: string[];
	/**
	 * `["Section Break", "Column Break", "Tab Break", "Fold"]` —
	 * `model/model.js:66`.
	 *
	 * Declared as a mutable `string[]`, NOT a tuple of literals: every consumer
	 * calls `frappe.model.layout_fields.includes(df.fieldtype)` with a plain
	 * `string`, which a `readonly ["Section Break", …]` tuple would reject.
	 */
	layout_fields: string[];
	/** `model/model.js:68-79`. */
	std_fields_list: string[];
	/** `["parent", "parenttype", "parentfield"]` — `model/model.js:81`. */
	child_table_field_list: string[];
	/** `model/model.js:83-99`. */
	core_doctypes_list: string[];
	/** `model/model.js:101-112`. */
	restricted_fields: string[];
	/** `model/model.js:114-122`. */
	html_fieldtypes: string[];
	/**
	 * Synthetic docfields for the standard columns. `model/model.js:124-140`.
	 * Each has `fieldname`, `fieldtype` and a translated `label` (and `options`
	 * on the two User links) — nothing else, so no `parent`.
	 */
	std_fields: DocField[];
	/** `["Int", "Float", "Currency", "Percent", "Duration"]` — `model/model.js:142`. */
	numeric_fieldtypes: string[];
	/** `[{ fieldname: "parent", fieldtype: "Data", label: __("Parent") }]` — `model/model.js:144`. */
	std_fields_table: DocField[];
	/** `["Table", "Table MultiSelect"]` — `model/model.js:146`. */
	table_fields: string[];

	/* -- caches ------------------------------------------------------------ */

	/** `localname -> server name`, filled after save. `model/sync.js:62`. */
	new_names: Record<string, string>;
	/** `doctype -> fieldname|"*" -> handlers`. `model/model.js:585-589`. */
	events: Record<string, Record<string, ModelTrigger[]>>;
	/** `doctype -> docname -> DocInfo`. `model/sync.js:5`, `:104-118`. */
	docinfo: Record<string, Record<string, DocInfo>>;
	/** See {@link FrappeModelUserSettings}. */
	user_settings: FrappeModelUserSettings;

	/* -- predicates -------------------------------------------------------- */

	/** Subscribes to realtime `doc_update`. `model/model.js:152-183`. */
	init(): void;

	/** `!no_value_type.includes(fieldtype)`. Accepts a df too. `model/model.js:185-191`. */
	is_value_type(fieldtype: FieldTypeLike): boolean;
	/** `model/model.js:193-197`. */
	is_non_std_field(fieldname: string): boolean;

	/**
	 * `model/model.js:861-867`:
	 * ```js
	 * if (!fieldtype) return;                                    // -> undefined
	 * if (typeof fieldtype === "object") fieldtype = fieldtype.fieldtype;
	 * return frappe.model.numeric_fieldtypes.includes(fieldtype);
	 * ```
	 * The bare `return` is why `undefined` is in the return type: passing a
	 * column with no `df` (a Status or Tag list column) yields `undefined`, not
	 * `false`. Both are falsy, so `? :` and `if` sites are unaffected — but a
	 * `=== false` comparison would be wrong.
	 */
	is_numeric_field(fieldtype?: FieldTypeLike): boolean | undefined;

	/* -- doctype loading --------------------------------------------------- */

	/**
	 * Ensures `locals.DocType[doctype]` exists, fetching
	 * `frappe.desk.form.load.getdoctype` if not. `model/model.js:217-247`.
	 *
	 * `async` is passed straight to jQuery's `async` ajax option; passing `false`
	 * makes the request synchronous (deprecated in browsers).
	 */
	with_doctype(
		doctype: string,
		callback?: (r?: { docs: DocTypeMeta[]; user_settings?: string; exc?: string }) => void,
		async?: boolean,
	): Promise<unknown>;

	/**
	 * Runs the `__list_js`/`__calendar_js`/`__tree_js`/`__kanban_js`/`__custom_list_js`
	 * assets (in that order: custom scripts last, so they override the standard
	 * definitions) and merges `__templates`.
	 * `frappe/public/js/frappe/model/model.js:249-272`.
	 */
	init_doctype(meta: DocTypeMeta): void;

	/**
	 * Ensures a document (and its docinfo) is loaded.
	 * `frappe/public/js/frappe/model/model.js:274-313`.
	 *
	 * Resolves with `frappe.get_doc(doctype, name)`, which returns `null` when
	 * the doctype slice is missing and `undefined` when the docname is. When
	 * `name` is omitted the doctype is treated as a Single (`if (!name) name = doctype;`).
	 *
	 * `callback` is called as `callback(name)` for a cache hit
	 * (`frappe/public/js/frappe/model/model.js:283`) and as `callback(name, r)` with
	 * the `getdoc` response after a fetch
	 * (`frappe/public/js/frappe/model/model.js:295`).
	 *
	 * `error_callback` is called when the `getdoc` request fails, as
	 * `error_callback(r, permission_denied)`
	 * (`frappe/public/js/frappe/model/model.js:303-309`). `r` is whatever
	 * `frappe.call`'s `error` handler received, which depends on the HTTP status: the
	 * parsed response on a 417 (`frappe/public/js/frappe/request.js:197`), the data
	 * and response text on a 501 (`frappe/public/js/frappe/request.js:201`), the
	 * jqXHR for a status with no handler (`frappe/public/js/frappe/request.js:368`),
	 * and nothing at all for a 401, 403, 404 or 500
	 * (`frappe/public/js/frappe/request.js:127`, `:174`, `:145`, `:216`) — so `r` is
	 * `unknown`, and a `PermissionError` (403) arrives with `r === undefined`.
	 * `permission_denied` is `true` when the server's `exc_type` was `PermissionError`
	 * (the per-request handler at `frappe/public/js/frappe/model/model.js:298-302`,
	 * dispatched by `frappe/public/js/frappe/request.js:468-476`), in which case the
	 * doc is also dropped from `locals`
	 * (`frappe/public/js/frappe/model/model.js:304-306`).
	 *
	 * TWO behaviours depend on it. Passing an `error_callback` bypasses the
	 * `locals` cache: the doc is refetched even when it and its docinfo are already
	 * loaded (`const use_cache = !error_callback && ...`,
	 * `frappe/public/js/frappe/model/model.js:277-282`). And the returned promise now
	 * REJECTS with `r` on a failed fetch (`frappe/public/js/frappe/model/model.js:308`),
	 * with or without an `error_callback`; before, it simply never settled. A
	 * rejection is not expressible in the `Promise` type — catch it.
	 */
	with_doc(
		doctype: string,
		name?: string,
		callback?: (name: string, r?: unknown) => void,
		error_callback?: (r: unknown, permission_denied: boolean) => void,
	): Promise<FrappeDoc | null | undefined>;

	/* -- docinfo ----------------------------------------------------------- */

	/** `frappe/public/js/frappe/model/model.js:315-317` — returns `null` when absent. */
	get_docinfo(doctype: string, name: string): DocInfo | null;
	/** No-op when the docinfo slot does not exist. `frappe/public/js/frappe/model/model.js:319-323`. */
	set_docinfo(doctype: string, name: string, key: string, value: unknown): void;
	/**
	 * `frappe/public/js/frappe/model/model.js:325-327` — `get_docinfo(...).shared`. **Throws** if there is
	 * no docinfo for the doc, because the source does not guard the `null`.
	 */
	get_shared(doctype: string, name: string): DocInfoRow[] | undefined;

	/* -- naming helpers ---------------------------------------------------- */

	/** `model/model.js:329-334`. */
	get_server_module_name(doctype: string): string;
	/** Slugify: spaces to underscores, lowercased. `model/model.js:336-338`. */
	scrub(txt: string): string;
	/** Inverse-ish of `scrub`: `-`/`_` to spaces, Title Cased. `model/model.js:340-344`. */
	unscrub(txt: string): string;

	/* -- permissions (frappe/public/js/frappe/model/model.js:346-470) ------ */

	/** `frappe/public/js/frappe/model/model.js:346-348`. */
	can_create(doctype: string): boolean;
	/** Returns `undefined` when `frappe.boot.user` is not loaded yet (`frappe/public/js/frappe/model/model.js:350-354`). */
	can_select(doctype: string): boolean | undefined;
	/** Returns `undefined` when `frappe.boot.user` is not loaded yet (`frappe/public/js/frappe/model/model.js:356-360`). */
	can_read(doctype: string): boolean | undefined;
	can_write(doctype: string): boolean;
	can_get_report(doctype: string): boolean;
	can_delete(doctype?: string): boolean;
	can_submit(doctype?: string): boolean;
	can_cancel(doctype?: string): boolean;
	/** `frm` short-circuits to `frm.perm[0].import === 1` (`frappe/public/js/frappe/model/model.js:414-422`). */
	can_import(doctype: string, frm?: unknown, meta?: DocTypeMeta | null): boolean;
	can_export(doctype: string, frm?: unknown): boolean;
	can_print(doctype: string | null, frm?: unknown): boolean;
	/**
	 * Whether a document of `doctype` in `docstatus` may be printed, by the Print
	 * Settings alone: a non-submittable doctype or a submitted doc (`docstatus == 1`)
	 * always may; a cancelled one only with `allow_print_for_cancelled`, a draft only
	 * with `allow_print_for_draft`; any other value may not
	 * (`frappe/public/js/frappe/model/model.js:437-444`). `docstatus` is compared
	 * with `==`, so a string is accepted. Split out of `can_print_doc`, which now
	 * delegates to it.
	 */
	can_print_docstatus(doctype: string, docstatus: number | string | null | undefined): boolean;
	/**
	 * `can_print_docstatus` AND `can_print(null, frm)` AND not a Single
	 * (`frappe/public/js/frappe/model/model.js:446-452`).
	 */
	can_print_doc(frm: unknown): boolean;
	can_email(doctype: string, frm?: unknown): boolean;
	/**
	 * `false` for everyone except `Administrator` while document sharing is disabled
	 * (`frappe.defaults.is_enabled("disable_document_sharing")`); otherwise
	 * `frm.perm[0].share === 1`, or the boot list when there is no `frm`
	 * (`frappe/public/js/frappe/model/model.js:459-470`).
	 */
	can_share(doctype: string, frm?: unknown): boolean;

	/* -- doctype predicates ------------------------------------------------ */

	/** Truthy row count of active Workflows. `model/model.js:385-387`. */
	has_workflow(doctype: string): number;
	/** Reads `locals.DocType[doctype].is_submittable` — so `0 | 1 | false | undefined`. */
	is_submittable(doctype?: string): FrappeCheck | false | undefined;
	is_table(doctype?: string): FrappeCheck | false | undefined;
	/** Checks `frappe.boot.single_types`. `model/model.js:399-402`. */
	is_single(doctype?: string): boolean;
	is_tree(doctype?: string): FrappeCheck | false | undefined;
	/**
	 * True when `__last_sync_on` is under 5s old. The body is
	 * `doc && doc.__last_sync_on && new Date() - doc.__last_sync_on < 5000`
	 * (`frappe/public/js/frappe/model/model.js:409-412`), so a missing doc or a doc
	 * that was never synced gives back `null` / `undefined`, not `false`.
	 */
	is_fresh(doc?: FrappeDoc | null): boolean | null | undefined;

	/* -- values ------------------------------------------------------------ */

	/** `model/model.js:472-490` — for table fields, true iff a child row exists. */
	has_value(dt: string, dn: string, fn: string): boolean;

	/** Filters `locals[doctype]` (falling back to `locals[":"+doctype]`). `model/model.js:492-496`. */
	get_list(doctype: string, filters?: ModelFilters): FrappeDoc[];

	/**
	 * Read one field. `model/model.js:498-526`.
	 *
	 * With a `callback` it goes to the server (`frappe.client.get_value`, which
	 * returns a `{fieldname: value}` **dict** — `frappe/client.py:166-167`,
	 * `get_value` with `as_dict=True`, `{}` when nothing matched) and returns `undefined`
	 * synchronously. Without one it reads `locals` and returns the value, or
	 * `null` when no row matched.
	 */
	get_value(
		doctype: string,
		filters: string | number | Record<string, unknown>,
		fieldname: string,
	): unknown;
	get_value(
		doctype: string,
		filters: string | number | Record<string, unknown>,
		fieldname: string | string[],
		callback: (message: Record<string, unknown>) => void,
	): void;

	/**
	 * Set one or more values locally and run the field triggers.
	 * `model/model.js:528-573`.
	 *
	 * Two supported shapes: `(doctype, docname, fieldname, value)` and
	 * `(doctype, docname, updates)` where `updates` is a plain object.
	 *
	 * A third, doc-first shape works since v16.68.0
	 * (`model/model.js:539-543`): `(doc, fieldname, value)` or `(doc, updates)`,
	 * where `doc` is a plain object.
	 */
	set_value(
		doctype: string,
		docname: string,
		fieldname: string,
		value: unknown,
		fieldtype?: string,
		skip_dirty_trigger?: boolean,
	): Promise<unknown>;
	set_value(
		doctype: string,
		docname: string,
		updates: Record<string, unknown>,
		value?: undefined,
		fieldtype?: string,
		skip_dirty_trigger?: boolean,
	): Promise<unknown>;
	/** Doc-first forms. `model/model.js:539-543`. */
	set_value(doc: FrappeDoc, fieldname: string, value: unknown): Promise<unknown>;
	set_value(doc: FrappeDoc, updates: Record<string, unknown>): Promise<unknown>;

	/** Register a field trigger; `fieldname` may be `"*"`. `model/model.js:575-590`. */
	on(doctype: string, fieldname: string, fn: ModelTrigger): void;
	/** Run the registered triggers serially. `model/model.js:592-621`. */
	trigger(
		fieldname: string,
		value: unknown,
		doc: FrappeDoc,
		skip_dirty_trigger?: boolean,
	): Promise<unknown>;

	/* -- doc access -------------------------------------------------------- */

	/**
	 * `model/model.js:623-631`. `name` may be a filter object, in which case the
	 * first match (or `null`) comes back. Returns `null` when the doctype slice
	 * is missing, `undefined` when only the docname is.
	 * Also aliased as the global `frappe.get_doc` (`model/model.js:907`).
	 */
	get_doc(
		doctype: string,
		name?: string | Record<string, unknown>,
	): FrappeDoc | null | undefined;

	/**
	 * `model/model.js:633-649`. Two shapes:
	 * `(doctype, parent, parentfield, filters?)` and `(doc, parentfield, filters?)`.
	 * Aliased as `frappe.get_children` (`model/model.js:908`).
	 */
	get_children(
		doctype: string,
		parent: string,
		parentfield: string,
		filters?: ModelFilters,
	): ChildDoc[];
	get_children(doc: FrappeDoc, parentfield: string, filters?: ModelFilters): ChildDoc[];

	/**
	 * `__("New {0}")` for an unsaved doc, else the `title_field` value, else `name`
	 * as a string. `frappe/public/js/frappe/model/model.js:663-675`.
	 *
	 * The `title_field` branch returns the field's RAW value
	 * (`get_title_from_title_field`, `frappe/public/js/frappe/model/model.js:651-661`),
	 * not a coerced string. A doc whose title field is unset (any falsy value)
	 * falls back to `String(doc.name)` (`frappe/public/js/frappe/model/model.js:671`),
	 * as does a doctype with no title field
	 * (`frappe/public/js/frappe/model/model.js:673`). Before v16.53 there was no
	 * such fallback and an unset title field gave back `null` / `undefined`.
	 */
	get_doc_title(doc: FrappeDoc): string;
	/**
	 * The value of `meta.title_field` on `doc`; when that field is a `Link` or
	 * `Dynamic Link` it is swapped for the linked record's title —
	 * `frappe.utils.get_link_title(doctype, value) ?? value`, the doctype being
	 * `df.options` or, for a Dynamic Link, `doc[df.options]`
	 * (`frappe/public/js/frappe/model/model.js:651-661`). Reads `meta.fields` with no
	 * guard, so `meta` must be a loaded DocType meta.
	 */
	get_title_from_title_field(doc: FrappeDoc, meta: DocTypeMeta): unknown;

	/** Deletes every child row from `locals` and empties the array. `model/model.js:677-682`. */
	clear_table(doc: FrappeDoc, parentfield: string): void;
	/** `model/model.js:684-689`. */
	remove_from_locals(doctype: string, name: string): void;
	/** Removes a doc and renumbers its siblings' `idx`. `model/model.js:691-715`. */
	clear_doc(doctype: string, name?: string): void;
	/** Also clears `locals[":"+doctype]`. `model/sync.js:73-78`. */
	delete_from_locals(doctype: string, name: string): void;

	/** `["name","amended_from","amendment_date","cancel_reason"]` plus `no_copy` fields. `model/model.js:717-727`. */
	get_no_copy_list(doctype: string): string[];

	/**
	 * Confirms with a destructive `frappe.warn` dialog (red primary button,
	 * "Permanently delete {0}?"), then calls `frappe.client.delete` and clears the doc
	 * from `locals`; `callback` runs only after a successful delete.
	 * `frappe/public/js/frappe/model/model.js:729-762`.
	 */
	delete_doc(doctype: string, docname: string, callback?: (r: unknown, rt?: unknown) => void): void;
	/** Opens the Rename dialog. `model/model.js:764-816`. */
	rename_doc(doctype: string, docname: string, callback?: (new_name: string) => void): void;
	/** `model/sync.js:80-102`. */
	rename_doc_in_locals(
		doctype: string,
		old_name: string,
		new_name: string,
		merge?: boolean,
	): void;

	/** In-place `flt(..., precision(...))` over Currency/Float fields. `model/model.js:818-831`. */
	round_floats_in(doc: FrappeDoc | null | undefined, fieldnames?: string[]): void;
	/** `frappe.throw`s when the field is falsy. `model/model.js:833-841`. */
	validate_missing(doc: FrappeDoc, fieldname: string): void;

	/**
	 * Flatten a doc and every child row into one array. `model/model.js:843-854`.
	 * Walks own enumerable keys, taking every `Array` whose key does not start
	 * with `_` — so `_comments`-style arrays are skipped but `__islocal` is not
	 * an array anyway. The parent is element 0.
	 */
	get_all_docs(doc: FrappeDoc): FrappeDoc[];

	/** `` `tabDocType`.`fieldname` ``, passthrough if already qualified. `model/model.js:856-859`. */
	get_full_column_name(fieldname: string, doctype: string): string;

	/** Recomputes the DocType form's `default_view` options. `model/model.js:869-903`. */
	set_default_views_for_doctype(doctype: string, frm: unknown): void;

	/* -- std fields -------------------------------------------------------- */

	/**
	 * Look up one of `std_fields` / `std_fields_table`. `model/model.js:199-215`.
	 * When not found: with `ignore` returns `{ fieldname }`; without it
	 * `msgprint`s "Unknown Column" and returns `undefined`.
	 */
	get_std_field(fieldname: string, ignore?: boolean): PartialDocField | undefined;

	/* -- sync (model/sync.js) ---------------------------------------------- */

	/**
	 * Ingest a server response into `locals` + `frappe.model.docinfo`.
	 * `model/sync.js:6-46`. Accepts `{docs, docinfo}`, a bare doc, or an array of
	 * docs (`if (!r.docs && !r.docinfo) r = { docs: r };`). Returns the doc list.
	 */
	sync(
		r: FrappeDoc | FrappeDoc[] | { docs?: FrappeDoc | FrappeDoc[]; docinfo?: DocInfo },
	): FrappeDoc[] | undefined;
	/** Mirrors a Print Format doc into `locals[":Print Format"]`. `model/sync.js:48-59`. */
	sync_print_format_for_meta(doc: FrappeDoc): void;
	/** `model/sync.js:61-71`. */
	rename_after_save(d: FrappeDoc, i: number): void;
	/** `model/sync.js:104-118`. */
	sync_docinfo(r: { docinfo?: DocInfo; docs?: FrappeDoc[] }): FrappeDoc[] | undefined;
	/** Registers a doc and its child rows in `locals`. `model/sync.js:120-154`. */
	add_to_locals(doc: FrappeDoc): void;
	/**
	 * Merges server values into the existing local doc rather than replacing it.
	 * `frappe/public/js/frappe/model/sync.js:156-264`.
	 *
	 * Child rows are matched by `name` against `locals` first and updated in place
	 * (`frappe/public/js/frappe/model/sync.js:185-197`); only a row that is no longer
	 * incoming is reused for a new one (`frappe/public/js/frappe/model/sync.js:198-235`),
	 * and a row needed at another index gets a fresh local entry
	 * (`frappe/public/js/frappe/model/sync.js:236-242`). Rows whose `name` is not incoming
	 * are dropped from `locals` (`frappe/public/js/frappe/model/sync.js:245-248`).
	 */
	update_in_locals(updated_doc: FrappeDoc): void;

	/* -- creation (model/create_new.js) ------------------------------------ */

	/**
	 * Build a new local doc (and push it onto the parent's child table when
	 * `parent_doc` is given). `model/create_new.js:9-71`.
	 */
	get_new_doc(
		doctype: string,
		parent_doc?: FrappeDoc | null,
		parentfield?: string | null,
		with_mandatory_children?: boolean,
	): FrappeDoc;
	/** `model/create_new.js:73-75`. */
	make_new_doc_and_get_name(doctype: string, with_mandatory_children?: boolean): string;
	/** `new-<slugified doctype>-<10 random chars>`. `model/create_new.js:77-80`. */
	get_new_name(doctype: string): string;
	/** Applies docfield/user/session defaults; returns the fieldnames it touched. `model/create_new.js:82-118`. */
	set_default_values(doc: FrappeDoc, parent_doc?: FrappeDoc | null): string[];
	/** Adds one empty row per mandatory Table field. `model/create_new.js:120-130`. */
	create_mandatory_children(doc: FrappeDoc): void;
	/**
	 * `frappe/public/js/frappe/model/create_new.js:132-236`. Also stamps `df.__default_value`.
	 * A read-only Link field gets neither a user-permission default nor a user
	 * default (`frappe/public/js/frappe/model/create_new.js:152`).
	 */
	get_default_value(df: DocField, doc: FrappeDoc, parent_doc?: FrappeDoc | null): unknown;
	/** `model/create_new.js:238-251`. */
	get_default_from_boot_docs(
		df: DocField,
		doc: FrappeDoc,
		parent_doc?: FrappeDoc | null,
	): unknown;

	/**
	 * Append a child row. `model/create_new.js:253-280`.
	 * Two shapes: `(parent_doc, parentfield)` — the doctype is looked up from the
	 * parent's meta — and `(parent_doc, doctype, parentfield, idx?)`.
	 * A supplied `idx` is inserted as `idx - 0.1` then the table is renumbered.
	 */
	add_child(parent_doc: FrappeDoc, parentfield: string): ChildDoc;
	add_child(
		parent_doc: FrappeDoc,
		doctype: string,
		parentfield: string,
		idx?: number,
	): ChildDoc;

	/** Deep-copy a doc, honouring `no_copy` and skipping Password fields. `model/create_new.js:282-329`. */
	copy_doc(
		doc: FrappeDoc,
		from_amend?: boolean,
		parent_doc?: FrappeDoc | null,
		parentfield?: string | null,
	): FrappeDoc;

	/**
	 * Server-side mapper (`frappe.model.mapper.make_mapped_doc`), then the
	 * registered guards, then a sync and a route to the new form.
	 * `frappe/public/js/frappe/model/create_new.js:361-409`.
	 *
	 * Returns `undefined` — not a promise — when called while an earlier call's
	 * guards are still deciding: the call is dropped
	 * (`frappe/public/js/frappe/model/create_new.js:366-368`). Throws (via
	 * `frappe.throw`) when `opts.frm` has unsaved changes
	 * (`frappe/public/js/frappe/model/create_new.js:369-372`).
	 */
	open_mapped_doc(opts: OpenMappedDocOptions): Promise<unknown> | undefined;

	/**
	 * Register a guard that may stop a mapped document from opening; the same
	 * function is registered once (`frappe/public/js/frappe/model/create_new.js:334-339`).
	 * The backing list (`_mapped_doc_guards`) and the in-flight counter
	 * (`_running_mapped_doc_guards`) are private and not declared.
	 */
	add_mapped_doc_guard(fn: MappedDocGuard): void;
	/** Unregister a guard (`frappe/public/js/frappe/model/create_new.js:341-345`). */
	remove_mapped_doc_guard(fn: MappedDocGuard): void;
	/**
	 * Run every registered guard in registration order and resolve `false` at the
	 * first one that returns a falsy value. A guard that throws is logged with
	 * `console.error` and skipped — it can never block the document
	 * (`frappe/public/js/frappe/model/create_new.js:347-359`).
	 */
	should_open_mapped_doc(mapped_doc: FrappeDoc, opts: OpenMappedDocOptions): Promise<boolean>;
}

/* -------------------------------------------------------------------------- */
/* frappe.meta                                                                 */
/* -------------------------------------------------------------------------- */

/** `fieldname -> DocField` for one doctype (or one doc's private copy). */
export type DocFieldMap = Record<string, DocField>;

/**
 * `frappe.meta` — the docfield index.
 *
 * Source: `frappe/public/js/frappe/model/meta.js`. All five caches are created by
 * `frappe.provide` at `meta.js:4-8`, so the namespace objects themselves always
 * exist; their per-doctype entries do not.
 */
export interface FrappeMetaNamespace {
	/**
	 * `doctype -> fieldname -> DocField`. `meta.js:4`, populated by
	 * `frappe.meta.add_field` (`meta.js:28-40`):
	 * ```js
	 * frappe.provide("frappe.meta.docfield_map." + df.parent);
	 * frappe.meta.docfield_map[df.parent][df.fieldname || df.label] = df;
	 * ```
	 * Two things to know:
	 * 1. **Both levels can be absent** until the doctype's meta has been synced.
	 *    They are typed without `| undefined` so that the standard
	 *    `if (frappe.meta.docfield_map[dt]) { …[dt][fn]… }` guard compiles under
	 *    `strict` (TS cannot narrow an element access keyed by a non-literal), but
	 *    a missing key really is `undefined` at runtime — always guard, as frappe
	 *    does in `form/grid.js:1512-1521` and `form/formatters.js:28-33`.
	 * 2. The inner key falls back to **`df.label`** when a field has no
	 *    `fieldname` (layout breaks, HTML fields) — `meta.js:30`.
	 */
	docfield_map: Record<string, DocFieldMap>;

	/**
	 * `doctype -> docname -> fieldname -> DocField` — a per-DOCUMENT deep copy so
	 * `set_df_property` on one open form does not leak into another.
	 * `meta.js:5`, built by `make_docfield_copy_for` (`meta.js:42-52`).
	 */
	docfield_copy: Record<string, Record<string, DocFieldMap>>;

	/** `doctype -> DocField[]`, in insertion order, de-duplicated by fieldname. `meta.js:6`, `:32-39`. */
	docfield_list: Record<string, DocField[]>;

	/** Declared by `frappe/public/js/frappe/model/meta.js:7` but never written anywhere in v16.50.0 — always `{}`. */
	doctypes: Record<string, unknown>;

	/** Declared by `frappe/public/js/frappe/model/meta.js:8` but never written anywhere in v16.50.0 — always `{}`. */
	precision_map: Record<string, unknown>;

	/**
	 * A frozen deep copy of the DocType doctype's own meta, kept because the
	 * "DocType" entry in `locals.DocType` gets overwritten by the DocType *doc*
	 * when you open the DocType form. `frappe/public/js/frappe/model/model.js:250-254`;
	 * `frappe.get_meta("DocType")` prefers it (`meta.js:11-13`).
	 */
	__doctype_meta?: DocTypeMeta;

	/** Index every field of a DocType meta and sync its print formats / workflows. `meta.js:18-25`. */
	sync(doc: DocTypeMeta): void;

	/** Add one docfield to `docfield_map` + `docfield_list`. `meta.js:28-40`. */
	add_field(df: DocField): void;

	/** Populate `docfield_copy[doctype][docname]`. `meta.js:42-52`. */
	make_docfield_copy_for(doctype: string, docname: string, docfield_list?: DocField[] | null): void;

	/**
	 * `get_docfield`, falling back to `frappe.model.std_fields`. `meta.js:54-69`.
	 * When the fallback also misses, `out` is left at whatever `get_docfield`
	 * returned, so the result is `null` (doctype not loaded) or `undefined` (doctype
	 * loaded, no such field) — never a sentinel.
	 */
	get_field(doctype: string, fieldname: string, name?: string): DocField | null | undefined;

	/**
	 * The docfield for `fieldname`, from the per-document copy when `name` is
	 * given, else the shared `docfield_map`. `meta.js:71-74`:
	 * ```js
	 * var fields_dict = frappe.meta.get_docfield_copy(doctype, name);
	 * return fields_dict ? fields_dict[fieldname] : null;
	 * ```
	 * `null` when the doctype is not loaded at all; `undefined` when the doctype
	 * is loaded but has no such field. Callers must handle both — frappe's own
	 * `get_label` does (`meta.js:225-226` `(df ? df.label : "") || fn`).
	 */
	get_docfield(doctype: string, fieldname: string, name?: string): DocField | null | undefined;

	/**
	 * `get_docfield(...).formatter = formatter`. `meta.js:76-78`.
	 * **Throws** if the docfield does not exist — the source does not guard.
	 */
	set_formatter(
		doctype: string,
		fieldname: string,
		name: string | undefined,
		formatter: DocFieldFormatter,
	): void;

	/** Installs a `<span class="indicator ...">` formatter. `meta.js:80-92`. */
	set_indicator_formatter(
		doctype: string,
		fieldname: string,
		name: string | undefined,
		get_text: () => string,
		get_color: () => string,
	): void;

	/** All docfields, `idx`-sorted, optionally filtered. `meta.js:94-104`. */
	get_docfields(
		doctype: string,
		name?: string,
		filters?: ModelFilters,
		docfield_list?: DocField[] | null,
	): DocField[];

	/**
	 * The `options` of every Link field. `meta.js:106-110`.
	 * `$.map` drops the `null`s, so no holes.
	 */
	get_linked_fields(doctype: string): string[];

	/**
	 * Link fields that respect user permissions, plus a synthetic ID entry.
	 * `meta.js:112-118`. NOTE: the body reads the bare global `name`
	 * (`window.name`), not a parameter — a long-standing upstream bug; the
	 * function takes no arguments beyond `doctype`.
	 */
	get_fields_to_check_permissions(doctype: string): PartialDocField[];

	/** `$.map` a docfield dict to an `idx`-sorted array. `meta.js:120-126`. */
	sort_docfields(docs: DocFieldMap | DocField[]): DocField[];

	/**
	 * The docfield dict to read from. `meta.js:128-136`.
	 * With no `name` this is the SHARED `docfield_map[doctype]` (mutating it
	 * affects every open form) and may be `undefined`; with a `name` it is the
	 * per-document copy, created on demand.
	 */
	get_docfield_copy(
		doctype: string,
		name?: string,
		docfield_list?: DocField[] | null,
	): DocFieldMap | undefined;

	/**
	 * Fieldnames matching `filters`. `meta.js:138-145`.
	 * The `name` parameter is accepted but IGNORED — the body reads
	 * `frappe.meta.docfield_map[doctype]` directly.
	 */
	get_fieldnames(doctype: string, name?: string | null, filters?: ModelFilters): string[];

	/**
	 * `meta.js:147-150` — returns the DocField itself (truthy) or `undefined`,
	 * NOT a boolean. `model/create_new.js:62-63` relies on that
	 * (`var df = frappe.meta.has_field(...); if (df && !df.no_copy)`).
	 */
	has_field(dt: string, fn: string): DocField | undefined;

	/**
	 * Table / Table MultiSelect docfields. `meta.js:152-164`.
	 * Virtual tables are skipped unless `include_computed` is set.
	 * `$.map` returns `[]` when `docfield_list[dt]` is missing.
	 */
	get_table_fields(dt: string, include_computed?: boolean): DocField[];

	/** Which doctype (parent or a child table) owns `key`. `null` when nothing matches. `meta.js:166-199`. */
	get_doctype_for_field(doctype: string, key: string): string | null;

	/** The parent's fieldname for a child doctype. **Throws** a string when not found. `meta.js:201-207`. */
	get_parentfield(parent_dt: string, child_dt: string): string;

	/** Translated standard labels, else `df.label`, else the fieldname. `meta.js:209-228`. */
	get_label(dt: string, fn: string, dn?: string): string;

	/** `get_label` run through `__(label, null, dt)` for non-standard fields. `meta.js:230-250`. */
	get_translated_label(dt: string, fn: string, dn?: string): string;

	/** The fixed paper-size list. `meta.js:252-286`. */
	get_print_sizes(): string[];

	/**
	 * Print Format names the current user may not see, by role. `meta.js:288-296`.
	 * Only Print Formats that carry roles are considered.
	 */
	get_restricted_print_formats(doctype: string): string[];

	/** Print Format names for a doctype, default first. `meta.js:298-333`. */
	get_print_formats(doctype: string): string[];

	/**
	 * Resolve a Currency field's currency. `meta.js:335-366`.
	 * Handles the `Doctype:fieldname:currency_fieldname` triple form of
	 * `df.options`, falls back to `frappe.boot.sysdefaults.currency || "USD"`.
	 */
	get_field_currency(df: DocField | PartialDocField, doc?: FrappeDoc | null): string;

	/**
	 * `df.precision` when truthy; else, for Currency, the `currency_precision`
	 * default when one is set — a stored `0` now counts, only `null`/`undefined`/`""`
	 * fall through (`frappe/public/js/frappe/model/meta.js:373-379`) — else the
	 * precision of the currency's number format
	 * (`frappe/public/js/frappe/model/meta.js:380-385`); any other fieldtype gets
	 * `float_precision`, or 3 (`frappe/public/js/frappe/model/meta.js:386-388`).
	 * `frappe/public/js/frappe/model/meta.js:368-390`.
	 */
	get_field_precision(df: DocField | PartialDocField, doc?: FrappeDoc | null): number;
}

/* -------------------------------------------------------------------------- */
/* Grid meta contract                                                          */
/* -------------------------------------------------------------------------- */

/**
 * The two `Grid` members that belong to this group's data model.
 *
 * The `Grid` class itself is declared in the **frappe-ui-form** group; it should
 * `extends`/spread this interface rather than redeclaring these members, so the
 * `DocTypeMeta` type stays single-sourced.
 *
 * Source: the `Grid` constructor, `frappe/public/js/frappe/form/grid.js:51-79`.
 */
export interface GridMetaContract {
	/**
	 * `frappe/public/js/frappe/form/grid.js:54` `this.doctype = this.df.options;` then `:60-62`
	 * ```js
	 * if (this.doctype) {
	 *     this.meta = frappe.get_meta(this.doctype);
	 * }
	 * ```
	 * Genuinely optional on two counts: the assignment is guarded by
	 * `this.doctype`, AND `frappe.get_meta` returns `null` when the doctype has
	 * not been loaded (`model/meta.js:14`
	 * `return locals["DocType"] ? locals["DocType"][doctype] : null;`).
	 *
	 * Frappe's own `allow_on_grid_editing` (`frappe/public/js/frappe/form/grid.js:90`)
	 * guards it: `return !this.meta || !!this.meta.editable_grid;`. Consumers that
	 * dereference it bare — e.g. `this.grid.meta.editable_grid` — need `?.`.
	 */
	meta?: DocTypeMeta | null;

	/**
	 * The grid-row HTML template, or `null`. `frappe/public/js/frappe/form/grid.js:66`
	 * initialises it to `null` unconditionally, then `:70-76` overwrites it from
	 * `this.frm.meta.__form_grid_templates[this.df.fieldname]` when the form's
	 * meta carries one. So it is always PRESENT, and `null` is the normal value —
	 * `string | null`, not optional.
	 */
	template: string | null;
}

/* -------------------------------------------------------------------------- */
/* Namespace roots                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The slice of the `frappe` global this group owns. The package author merges it
 * into the assembled global `frappe` object.
 *
 * `frappe.get_doc` / `get_children` / `get_list` are legacy aliases installed by
 * `model/model.js:907-909`; `frappe.get_meta` is defined at `model/meta.js:10-15`
 * and `frappe.get_user_settings` at `model/user_settings.js:52-58`.
 */
export interface FrappeModelMetaGlobals {
	model: FrappeModelNamespace;
	meta: FrappeMetaNamespace;

	/**
	 * `model/meta.js:10-15`. Returns `null` when `locals.DocType` itself is
	 * missing, and `undefined` when the doctype is simply not loaded — frappe
	 * guards both (`form/formatters.js:462` uses `frappe.get_meta(df.parent)?.…`).
	 * `"DocType"` is special-cased to `frappe.meta.__doctype_meta`.
	 */
	get_meta(doctype: string): DocTypeMeta | null | undefined;

	/**
	 * Alias of {@link FrappeModelNamespace.get_doc} — `model/model.js:907`.
	 *
	 * COLLISION RESOLVED — `FrappeCore` declared `get_doc`/`get_list`/`get_children`
	 * too, with different signatures, which made a composite
	 * `interface Frappe extends FrappeCore, FrappeModelMetaGlobals` a hard TS2320.
	 * This file wins ownership: all three are defined in
	 * `frappe/public/js/frappe/model/model.js` and merely *aliased* onto the root
	 * at `model.js:907-909`, so the model group is where they live. The type
	 * parameter and the notes below were carried over from the `core.d.ts` copy so
	 * nothing was lost in the merge.
	 *
	 * Synchronous `locals` lookup — **no network**; `model.js:623-632`. Three
	 * shapes: `get_doc(doctype, name)`, `get_doc(name)` for single doctypes
	 * (`if (!name) name = doctype`, model.js:624), and `get_doc(doctype, filters)`
	 * which delegates to `frappe.get_list` and returns the **first** match
	 * (model.js:625-629).
	 *
	 * Returns `null` when the doctype bucket is missing and `undefined` when the
	 * bucket exists but the name is not in it — `locals[doctype][name]`
	 * (model.js:630) is an unchecked index. For a server round-trip use
	 * {@link FrappeDb.get_doc} instead.
	 */
	get_doc<T extends FrappeDoc = FrappeDoc>(
		doctype: string,
		name?: string | Record<string, unknown>,
	): T | null | undefined;

	/**
	 * Alias of {@link FrappeModelNamespace.get_children} — `model/model.js:908`.
	 *
	 * Either `(doctype, parent, parentfield, filters?)` or
	 * `(doc, parentfield, filters?)` — the overload is selected at runtime by
	 * `$.isPlainObject(doctype)` (model.js:635). Returns `doc[parentfield] || []`,
	 * so `[]` when the parentfield is empty.
	 */
	get_children<T extends ChildDoc = ChildDoc>(
		doctype: string,
		parent: string,
		parentfield: string,
		filters?: ModelFilters,
	): T[];
	get_children<T extends ChildDoc = ChildDoc>(
		doc: FrappeDoc,
		parentfield: string,
		filters?: ModelFilters,
	): T[];

	/**
	 * Alias of {@link FrappeModelNamespace.get_list} — `model/model.js:909`.
	 *
	 * Filters `locals[doctype]` (falling back to `locals[":" + doctype]` for
	 * singles) in memory — `model.js:492-496`. Returns `[]` when nothing is cached.
	 */
	get_list<T extends FrappeDoc = FrappeDoc>(
		doctype: string,
		filters?: ModelFilters,
	): T[];

	/**
	 * `model/user_settings.js:52-58`. Always returns an object — `{}` when the
	 * doctype (or `key`) has nothing cached. The value shape is view-specific
	 * (`"GridView"`, `"List"`, `"Report"`, …), so it stays open, except for
	 * `"GridView"`: the column layouts saved for the doctype's child tables,
	 * keyed by child doctype (written by the grid,
	 * `frappe/public/js/frappe/form/grid.js:639`, read back at
	 * `frappe/public/js/frappe/form/grid.js:1560-1574`).
	 */
	get_user_settings(doctype: string, key: "GridView"): Partial<Record<string, GridViewColumn[]>>;
	get_user_settings(doctype: string, key?: string): Record<string, unknown>;

	/**
	 * `frappe.perm` — see {@link FrappePermNamespace}; `frappe/public/js/frappe/model/perm.js:4,19`.
	 * In the desk bundle (`frappe/public/js/desk.bundle.js:92`) and the website
	 * bundle (`frappe/public/js/frappe-web.bundle.js:47`) alike; both run it at
	 * load, before any app script, so it is not optional.
	 */
	perm: FrappePermNamespace;
	/**
	 * `frappe.workflow` — see {@link FrappeWorkflowNamespace}; `frappe/public/js/frappe/model/workflow.js:4-6`.
	 * In the desk bundle only (`frappe/public/js/desk.bundle.js:93`). A website
	 * page has none; `frappe-types/web` does not subtract it (see the
	 * over-approximation note in `src/web.d.ts`).
	 */
	workflow: FrappeWorkflowNamespace;
}

// ---------------------------------------------------------------------------
// frappe.perm and frappe.workflow
// ---------------------------------------------------------------------------

/*
 * The desk's client-side answers to "may this user do that to this document?"
 * and "which workflow state is it in?": `frappe/public/js/frappe/model/perm.js`
 * and `frappe/public/js/frappe/model/workflow.js`.
 *
 * The evaluated permission array these functions return is the package's one
 * {@link Permission} type, the same one `Form#perm` and `BaseControl#perm`
 * hold. `Grid#perm` may instead be the field's stored {@link DocPerm} rows;
 * {@link FrappePermNamespace.get_field_display_status} and
 * {@link FrappePermNamespace.is_visible}, which read only the `read` and
 * `write` of the entry at `df.permlevel`, accept either.
 *
 * The seven upper-case window constants `perm.js` assigns for backward
 * compatibility (`READ`, `WRITE`, … — `frappe/public/js/frappe/model/perm.js:9-17`)
 * are bare globals, declared with the other window helpers in `global.d.ts`.
 */

// ---------------------------------------------------------------------------
// frappe.perm
// ---------------------------------------------------------------------------

/**
 * One entry of {@link FrappePermNamespace.get_match_rules}: either the user's User
 * Permissions, keyed by the LABEL of the link field they restrict
 * (`frappe/public/js/frappe/model/perm.js:208-222`), or the owner rule
 * `{ Owner: user }` (`:226-228`). Display data for the list sidebar, not
 * filters.
 */
export type FrappePermMatchRule = Record<string, string[]> | { Owner: string };

/**
 * What {@link FrappePermNamespace.filter_allowed_docs_for_doctype} returns when asked for
 * the default doc — `frappe/public/js/frappe/model/perm.js:335-343`.
 */
export interface FrappeAllowedDocs {
	/** The permitted document names (`frappe/public/js/frappe/model/perm.js:333`). */
	allowed_records: string[];
	/** The first permission marked `is_default`, or `undefined` when none is (`frappe/public/js/frappe/model/perm.js:336-342`). */
	default_doc: string | undefined;
}

/**
 * `frappe.perm` — `frappe.provide("frappe.perm")` then `$.extend`
 * (`frappe/public/js/frappe/model/perm.js:4,19`). Every member is an arrow
 * function or a plain value, so they can be passed around detached.
 *
 * The answers are only as good as the DocType meta in `locals`: without it,
 * {@link FrappePermNamespace.get_perm} falls back to the lists in `frappe.boot.user`
 * and returns a degraded, uncached result (see {@link Permission}). Load the
 * meta first (`frappe.model.with_doctype`) when that matters.
 */
export interface FrappePermNamespace {
	/**
	 * The fourteen standard rights, in this order: `select`, `read`, `write`,
	 * `create`, `delete`, `submit`, `cancel`, `amend`, `report`, `import`,
	 * `export`, `print`, `email`, `share`
	 * (`frappe/public/js/frappe/model/perm.js:20-35`). A plain mutable array;
	 * a doctype's custom rights are added by {@link FrappePermNamespace.get_rights}, not
	 * here.
	 */
	rights: string[];
	/**
	 * `frappe/public/js/frappe/model/perm.js:37` — the per-doctype cache
	 * {@link FrappePermNamespace.get_perm} fills (`:63-73`). Only a result computed with
	 * the meta loaded is cached, and a doctype not yet asked about has no entry.
	 */
	doctype_perm: Record<string, Permission[] | undefined>;
	/**
	 * `frappe/public/js/frappe/model/perm.js:43-48` — {@link FrappePermNamespace.rights}
	 * plus the custom permission types `frappe.boot.doctype_ptype_map` lists for
	 * `doctype`. Returns the `rights` array ITSELF (not a copy) when there are
	 * none, or when `doctype` is falsy.
	 */
	get_rights(doctype?: string | null): string[];
	/**
	 * `frappe/public/js/frappe/model/perm.js:50-53` — whether
	 * {@link FrappePermNamespace.get_perm}`(doctype, doc)` grants `ptype` at `permlevel`.
	 * `permlevel` defaults to `0` and `ptype` to `"read"`; `ptype` may be a
	 * custom permission type. A permlevel with no entry is `false`.
	 */
	has_perm(doctype: string, permlevel?: number, ptype?: string, doc?: FrappeDoc | null): boolean;
	/**
	 * `frappe/public/js/frappe/model/perm.js:55-76` — the evaluated permission
	 * array, indexed by permlevel. With a saved `doc` (one without `__islocal`)
	 * it is recomputed for that document — ownership, User Permissions and
	 * shares applied (`:59-61`); otherwise it is the doctype's cached array, or
	 * a freshly computed one that is cached only if the meta is loaded
	 * (`:63-73`). The array may be sparse; see {@link Permission}.
	 */
	get_perm(doctype: string, doc?: FrappeDoc | null): Permission[];
	/**
	 * `frappe/public/js/frappe/model/perm.js:78-157` — the uncached computation
	 * behind {@link FrappePermNamespace.get_perm}. Administrator always gets `read`
	 * (`:84-86`); with no meta in `locals` only the `frappe.boot.user` lists are
	 * consulted (`:88-108`); with a `doc` its docinfo permissions, the
	 * `if_owner` narrowing and the document's shares are applied (`:112-149`).
	 */
	_get_perm(doctype: string, doc?: FrappeDoc | null): Permission[];
	/**
	 * `frappe/public/js/frappe/model/perm.js:159-196` — the rights the user's
	 * roles grant through the meta's DocPerm rows, one entry per permlevel
	 * that has a row. Reads `meta.name` and `meta.permissions` only.
	 */
	get_role_permissions(meta: DocTypeMeta): Permission[];
	/**
	 * `frappe/public/js/frappe/model/perm.js:198-230` — the restrictions on the
	 * user's READ access to `doctype`: the User Permissions on each link field,
	 * and `{ Owner: user }` when read is granted only through `if_owner`. See
	 * {@link FrappePermMatchRule}. `ptype` is accepted and defaulted to
	 * `"read"` (`:201`), then never used: the rules are the same for any value.
	 */
	get_match_rules(doctype: string, ptype?: string): FrappePermMatchRule[];
	/**
	 * `frappe/public/js/frappe/model/perm.js:232-308` — `"Write"`, `"Read"` or
	 * `"None"` for `df`, the status a form control renders with.
	 *
	 * - With no `perm` but a `doc`, `perm` is
	 *   {@link FrappePermNamespace.get_perm}`(doc.doctype, doc)` (`:235-237`).
	 * - With neither, only `df`'s own `hidden`, `hidden_due_to_dependency`,
	 *   `read_only` and `is_virtual` decide (`:239-243`).
	 * - Otherwise the permlevel's `write` and `read` decide (`:245-256`), then
	 *   `hidden` and `hidden_due_to_dependency`, and, only with a `doc`,
	 *   submission (`docstatus > 0` makes it read-only unless
	 *   `allow_on_submit`), `read_only` and `set_only_once` (`:258-307`).
	 *
	 * A workflow step sits between them (`:284-293`) but changes nothing: it can
	 * only set `"Read"` when the status is already `"Read"`. It still reads the
	 * GLOBAL `cur_frm`, whatever `doc` is.
	 *
	 * **Mutates `df`**: a falsy `df.permlevel` is set to `0` (`:245`).
	 * `explain` logs each step to the console.
	 */
	get_field_display_status(
		df: DocField,
		doc?: FrappeDoc | null,
		perm?: readonly (Permission | DocPerm)[] | null,
		explain?: boolean,
	): DisplayStatus;
	/**
	 * `frappe/public/js/frappe/model/perm.js:310-319` —
	 * {@link FrappePermNamespace.get_field_display_status} is not `"None"`. A fieldname
	 * is looked up with `frappe.meta.get_docfield` on `doc`'s doctype
	 * (`:311-314`), so it needs a `doc`; a DocField is passed on with `doc` as
	 * is, which may then be absent.
	 */
	is_visible(df: string, doc: FrappeDoc, perm?: readonly (Permission | DocPerm)[] | null): boolean;
	is_visible(df: DocField, doc?: FrappeDoc | null, perm?: readonly (Permission | DocPerm)[] | null): boolean;
	is_visible(df: DocField | string, doc: FrappeDoc, perm?: readonly (Permission | DocPerm)[] | null): boolean;
	/**
	 * `frappe/public/js/frappe/model/perm.js:321-324` — the `doc` of each User
	 * Permission that applies to `doctype` (its `applicable_for` is `doctype`,
	 * or empty).
	 */
	get_allowed_docs_for_doctype(
		user_permissions: readonly FrappeUserPermissionValue[] | null | undefined,
		doctype: string,
	): string[];
	/**
	 * `frappe/public/js/frappe/model/perm.js:326-347` — the User Permissions
	 * that apply to `doctype`, as an {@link FrappeAllowedDocs} (the default:
	 * `with_default_doc` is `true`) or, with `false`, as the bare list of names.
	 */
	filter_allowed_docs_for_doctype(
		user_permissions: readonly FrappeUserPermissionValue[] | null | undefined,
		doctype: string,
		with_default_doc?: true,
	): FrappeAllowedDocs;
	filter_allowed_docs_for_doctype(
		user_permissions: readonly FrappeUserPermissionValue[] | null | undefined,
		doctype: string,
		with_default_doc: false,
	): string[];
	filter_allowed_docs_for_doctype(
		user_permissions: readonly FrappeUserPermissionValue[] | null | undefined,
		doctype: string,
		with_default_doc: boolean,
	): FrappeAllowedDocs | string[];
}

// ---------------------------------------------------------------------------
// frappe.workflow
// ---------------------------------------------------------------------------

/**
 * One `states` row of a Workflow document — the Workflow Document State
 * doctype (`frappe/workflow/doctype/workflow_document_state/workflow_document_state.json`).
 * Only the fields `workflow.js` reads are described; the rest are typed from
 * that doctype.
 */
export interface WorkflowDocumentState extends ChildDoc {
	/** The state's name, a Workflow State (reqd). */
	state: string;
	/**
	 * The docstatus a document in this state has — a Select of `"0"`, `"1"`,
	 * `"2"` (default `"0"`), so a STRING; `get_default_state` compares it
	 * through `cint` (`frappe/public/js/frappe/model/workflow.js:32`).
	 */
	doc_status: "0" | "1" | "2";
	/** A field the transition into this state sets; collected by `get_update_fields` (`frappe/public/js/frappe/model/workflow.js:72-79`). */
	update_field?: string | null;
	/** The value {@link WorkflowDocumentState.update_field} is set to. */
	update_value?: string | null;
	/** The one role that may edit a document in this state (reqd, `frappe/workflow/doctype/workflow_document_state/workflow_document_state.json:60-69`); read by `get_document_state_roles` (`frappe/public/js/frappe/model/workflow.js:48`). */
	allow_edit: string;
	message?: string | null;
	next_action_email_template?: string | null;
	is_optional_state?: FrappeCheck;
	workflow_builder_id?: string | null;
	/** Collected into `frappe.workflow.avoid_status_override` (`frappe/public/js/frappe/model/workflow.js:15-17`). */
	avoid_status_override?: FrappeCheck;
	send_email?: FrappeCheck;
	evaluate_as_expression?: FrappeCheck;
}

/**
 * One `transitions` row of a Workflow document — the Workflow Transition
 * doctype (`frappe/workflow/doctype/workflow_transition/workflow_transition.json`).
 * `state`, `action`, `next_state` and `allowed` are required Links
 * (`frappe/workflow/doctype/workflow_transition/workflow_transition.json:23-62`).
 * Also the element of what `frappe.workflow.get_transitions` resolves with,
 * which the server builds with `transition.as_dict()`
 * (`frappe/model/workflow.py:72-78`).
 */
export interface WorkflowTransition extends ChildDoc {
	/** The state the transition leaves (reqd). */
	state: string;
	/** The Workflow Action Master name shown on the button (reqd). */
	action: string;
	/** The state the transition enters (reqd). */
	next_state: string;
	/** The role allowed to make it (reqd). */
	allowed: string;
	/** Default `1`. */
	allow_self_approval?: FrappeCheck;
	/** A Python expression, evaluated server-side. */
	condition?: string | null;
	workflow_builder_id?: string | null;
	send_email_to_creator?: FrappeCheck;
	transition_tasks?: string | null;
}

/**
 * A Workflow document as `frappe.workflow` holds it: the active workflow of a
 * doctype, which the form meta ships as `__workflow_docs`
 * (`frappe/desk/form/meta.py:223-232`) and `frappe.model.sync` puts into
 * `locals` (`frappe/public/js/frappe/model/meta.js:24`), whence
 * `frappe.get_list("Workflow", …)` reads it
 * (`frappe/public/js/frappe/model/workflow.js:11`). Fields from
 * `frappe/workflow/doctype/workflow/workflow.json`.
 */
export interface WorkflowDoc extends FrappeDoc {
	workflow_name: string;
	/** The doctype the workflow governs. */
	document_type: string;
	is_active?: FrappeCheck;
	override_status?: FrappeCheck;
	send_email_alert?: FrappeCheck;
	enable_action_confirmation?: FrappeCheck;
	/** The document field holding the state (reqd, default `"workflow_state"`). */
	workflow_state_field: string;
	states: WorkflowDocumentState[];
	transitions: WorkflowTransition[];
	/** The workflow builder's layout, a JSON string. */
	workflow_data?: string | null;
}

/**
 * `frappe.workflow` — an object literal assigned over the provided namespace
 * (`frappe/public/js/frappe/model/workflow.js:4-97`).
 *
 * Everything is answered from the Workflow document in `locals`, so the
 * doctype's meta must have been loaded (it brings the workflow along). The
 * functions that read `workflows[doctype]` directly — `get_default_state`,
 * `get_document_state_roles`, `is_self_approval_enabled`, `get_update_fields`,
 * `get_all_transitions`, `get_all_transition_actions` and `get_state` —
 * **throw** for a doctype with no workflow, since that entry is then
 * `undefined`. Check {@link FrappeWorkflowNamespace.get_state_fieldname} first.
 *
 * `get_state` and `get_all_transition_actions` use `this`
 * (`frappe/public/js/frappe/model/workflow.js:81`, `:92`), so call them on
 * `frappe.workflow`, not detached.
 */
export interface FrappeWorkflowNamespace {
	/**
	 * `frappe/public/js/frappe/model/workflow.js:7` — doctype → its workflow's
	 * state field, `null` once {@link FrappeWorkflowNamespace.setup} found no workflow
	 * (`:19`), and no entry before it ran.
	 */
	state_fields: Record<string, string | null | undefined>;
	/** `frappe/public/js/frappe/model/workflow.js:8,13` — doctype → its Workflow document. */
	workflows: Record<string, WorkflowDoc | undefined>;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:9,15-17` — doctype → the states
	 * whose `avoid_status_override` is set.
	 */
	avoid_status_override: Record<string, string[] | undefined>;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:10-21` — reads the doctype's
	 * Workflow from `locals` and fills the three maps above. Runs again on
	 * every call; most of the functions below call it first.
	 */
	setup(doctype: string): void;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:22-27` — the field holding the
	 * workflow state, or `null` when the doctype has no workflow. Sets up on
	 * first use.
	 */
	get_state_fieldname(doctype: string): string | null;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:28-38` — the first state whose
	 * `doc_status` equals `docstatus` (compared through `cint`, so a missing
	 * docstatus means `0`), or `null` when none does. **Throws** when the
	 * doctype has no workflow.
	 */
	get_default_state(doctype: string, docstatus?: number | string | null): string | null;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:39-42` — the transitions the
	 * user may take from `doc`'s current state, from the server
	 * (`frappe.model.workflow.get_transitions`, `frappe/model/workflow.py:45-78`),
	 * which reloads the document from the database and keeps the transitions
	 * whose role the user has and whose condition holds. Rejects when the
	 * document has no workflow state (`frappe/model/workflow.py:63-67`).
	 */
	get_transitions(doc: FrappeDoc): Promise<WorkflowTransition[]>;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:43-49` — the `allow_edit` role
	 * of each `states` row named `state` (one role per row; a state may have
	 * several rows). **Throws** when the doctype has no workflow.
	 */
	get_document_state_roles(doctype: string, state: string): string[];
	/**
	 * `frappe/public/js/frappe/model/workflow.js:50-52` — reads
	 * `allow_self_approval` off the Workflow DOCUMENT, where the Workflow
	 * doctype has no such field (it is a {@link WorkflowTransition}
	 * field), so it is `undefined` unless a customisation adds one. Typed as
	 * what it reads. **Throws** when the doctype has no workflow.
	 */
	is_self_approval_enabled(doctype: string): unknown;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:53-71` — `true` when the
	 * document `locals[doctype][name]` is saved, has a workflow state, and
	 * none of the user's roles may edit it in that state. `false` for a
	 * doctype without a workflow, a document not in `locals`, or an unsaved one.
	 * **Throws** when the doctype has a workflow but no document of it was ever
	 * loaded, because `locals[doctype]` is then undefined (:56); only syncing
	 * or creating a document creates that map
	 * (`frappe/public/js/frappe/model/sync.js:121`,
	 * `frappe/public/js/frappe/model/create_new.js:10`), loading the meta does not.
	 */
	is_read_only(doctype: string, name: string): boolean;
	/**
	 * `frappe/public/js/frappe/model/workflow.js:72-79` — the `update_field`
	 * of each of the workflow's states, in state order, with `null` and
	 * `undefined` dropped (`$.map`). Not a distinct set: `$.unique` is jQuery
	 * 3.7's `uniqueSort`, written for DOM nodes; on strings it keeps the order
	 * and removes only ADJACENT duplicates, and its pass stops at the first
	 * empty string. **Throws** when the doctype has no workflow.
	 */
	get_update_fields(doctype: string): string[];
	/**
	 * `frappe/public/js/frappe/model/workflow.js:80-87` — `doc`'s workflow
	 * state, falling back to {@link FrappeWorkflowNamespace.get_default_state} for its
	 * docstatus. **Throws** when the doctype has no workflow.
	 */
	get_state(doc: FrappeDoc): string | null;
	/** `frappe/public/js/frappe/model/workflow.js:88-90` — every transition of the workflow. **Throws** when the doctype has none. */
	get_all_transitions(doctype: string): WorkflowTransition[];
	/** `frappe/public/js/frappe/model/workflow.js:91-96` — the `action` of every transition, duplicates kept. **Throws** when the doctype has no workflow. */
	get_all_transition_actions(doctype: string): string[];
}

// ---------------------------------------------------------------------------
// File
// ---------------------------------------------------------------------------

/**
 * A File document as the server sends it — the File doctype
 * (`frappe/core/doctype/file/file.json:36-191`). What `upload_file` returns
 * when no `method` is given (`frappe/handler.py:137`): it saves a new File and returns it
 * (`frappe/handler.py:234-246`), the response's `message`. The desk uploader
 * hands it to `on_success` (`frappe/public/js/frappe/file_uploader/FileUploader.vue:623-637`).
 *
 * A document is sent as `as_dict(no_nulls=True)`
 * (`frappe/model/document.py:2363-2364`), so a field left empty is missing
 * rather than `null`; the Check fields always carry `0` or `1`.
 *
 * Hand-written like {@link DocPerm}: the registry is empty here, and
 * `frappe-types gen-registry` types an app's own doctypes, not frappe's.
 */
export interface FrappeFileDoc extends FrappeDoc {
	doctype: "File";
	/** The file's name with its extension; a file's `name` is a hash (`frappe/core/doctype/file/file.py:102-103`) — `frappe/core/doctype/file/file.json:38`. */
	file_name?: string;
	/** `frappe/core/doctype/file/file.json:49`; `upload_file` sets it with `cint` (`frappe/handler.py:243`). */
	is_private: FrappeCheck;
	/** `frappe/core/doctype/file/file.json:69`. */
	is_home_folder: FrappeCheck;
	/** `frappe/core/doctype/file/file.json:77`. */
	is_attachments_folder: FrappeCheck;
	/** Bytes — `frappe/core/doctype/file/file.json:83`. */
	file_size?: number;
	/** `/files/…`, `/private/files/…` or a remote URL — `frappe/core/doctype/file/file.json:97`. */
	file_url?: string;
	/** `frappe/core/doctype/file/file.json:103`. */
	thumbnail_url?: string;
	/** The parent folder, a File — `frappe/core/doctype/file/file.json:109`; `"Home"` from `upload_file` by default (`frappe/handler.py:164`). */
	folder?: string;
	/** `frappe/core/doctype/file/file.json:119`. */
	is_folder: FrappeCheck;
	/** `frappe/core/doctype/file/file.json:130`. */
	attached_to_doctype?: string;
	/** `frappe/core/doctype/file/file.json:142`. */
	attached_to_name?: string;
	/** The Attach field the file fills — `frappe/core/doctype/file/file.json:148`. */
	attached_to_field?: string;
	/** `frappe/core/doctype/file/file.json:154`. */
	old_parent?: string;
	/** `frappe/core/doctype/file/file.json:160`. */
	content_hash?: string;
	/** `frappe/core/doctype/file/file.json:167`. */
	uploaded_to_dropbox: FrappeCheck;
	/** `frappe/core/doctype/file/file.json:174`. */
	uploaded_to_google_drive: FrappeCheck;
	/** The extension, upper-cased, e.g. `"PDF"` (`frappe/core/doctype/file/file.py:532-537`) — `frappe/core/doctype/file/file.json:184`. */
	file_type?: string;
}
