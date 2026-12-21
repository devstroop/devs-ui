# Forms Components

41 input, action, selection, editor, and form-layout components (`src/components/forms/`).

## Actions and toolbars

| Component | Key props |
| :--- | :--- |
| `Button` | `variant?: UiVariant`, `severity?: UiSeverity`, `shade?: UiShade`, `size?: UiSize`, `iconOnly?`, `icon?`, `endIcon?`, `isBusy?`, `busyText?`, `href?`, `visible?` |
| `ButtonGroup` | `orientation?: "horizontal" \| "vertical"`, `variant?`, `severity?`, `shade?`, `size?`, `stretch?`, `disabled?`, `children` |
| `SplitButton` | `label?`, `icon?`, `iconColor?`, `dropDownIcon?`, `alwaysOpenPopup?`, `onClick?`, `disabled?`, `isBusy?`, `busyText?`, `variant?`, `severity?`, `shade?`, `size?`, `items: SplitButtonItem[]`, `menuLabel?`, `visible?` |
| `ToggleButton` | `pressed?`, `defaultPressed?`, `onPressedChange?`, `text?`, `variant?`, `severity?`, `shade?`, `toggleVariant?`, `toggleSeverity?`, `toggleShade?`, `icon?`, `toggleIcon?`, `size?`, `iconOnly?`, `visible?`, `children` |
| `Fab` | `icon?`, `label?`, `floating?`, `variant?`, `severity?`, `shade?`, `size?: UiSize`, `isBusy?`, `busyText?`, `visible?`, `href?` (composes `Button`) |
| `FabMenu` | `items: FabMenuItem[]`, `open?`, `defaultOpen?`, `onOpenChange?`, `icon?`, `toggleIcon?`, `variant?`, `severity?`, `shade?`, `toggleSeverity?`, `toggleShade?`, `size?`, `direction?: "top" \| "bottom" \| "left" \| "right" \| "start" \| "end"`, `floating?`, `ariaLabel?`, `disabled?`, `visible?` |
| `Toolbar` | `variant?: UiVariant`, `orientation?: "horizontal" \| "vertical"`, `overflowMode?: "wrap" \| "scroll" \| "menu"`, `overflowButtonAriaLabel?`, `visible?`, `children` (paired with `ToolbarItem`, `ToolbarSeparator`, and `ToolbarSpacer`) |

## Text, numeric, and masked inputs

| Component | Key props |
| :--- | :--- |
| `TextBox` | `value?`, `mono?`, `invalid?`, `size?: "sm" \| "md" \| "lg"`, `leadingIcon?`, `trailing?`, `clearable?`, `clearLabel?`, `onClear?`, `onChange?` |
| `TextArea` | `value?`, `mono?`, `invalid?`, `onChange?` |
| `Password` | `value?`, `allowReveal?`, `invalid?`, `onChange?` |
| `Numeric` | `value?`, `min?`, `max?`, `step?`, `showUpDown?`, `invalid?`, `onChange?` |
| `Mask` | `mask`, `value?`, `invalid?`, `onChange?` |
| `SecurityCode` | `value`, `count?`, `type?: "numeric" \| "alphanumeric"`, `disabled?`, `onChange` |
| `AutoComplete` | `options: string[]`, `value`, `placeholder?`, `disabled?`, `maxResults?`, `onChange` |
| `VirtualKeyboard` | `layout?: "qwerty" \| "numeric"`, `onKey`, `onBackspace?`, `onEnter?` |

## Dropdowns, chips, and choices

| Component | Key props |
| :--- | :--- |
| `DropDown<T>` | `options`, `value`, `placeholder?`, `searchable?`, `clearable?`, `disabled?`, `onChange` |
| `DropDownDataGrid<T>` | `rows`, `columns`, `getRowKey`, `getRowLabel`, `value`, `placeholder?`, `disabled?`, `onChange(key, row)` |
| `CheckBox` | `checked?`, `triState?`, `indeterminate?`, `label?`, `disabled?`, `readOnly?`, `visible?`, `onChange?` |
| `CheckBoxList<T>` | `options`, `value: T[]`, `orientation?: "horizontal" \| "vertical"`, `gap?`, `align?`, `justify?`, `wrap?`, `allowSelectAll?`, `selectAllText?`, `renderOption?`, `disabled?`, `readOnly?`, `visible?`, `onChange` |
| `RadioButtonList<T>` | `name?`, `options`, `value`, `orientation?: "horizontal" \| "vertical"`, `gap?`, `align?`, `justify?`, `wrap?`, `renderOption?`, `disabled?`, `readOnly?`, `visible?`, `onChange` |
| `Switch` | `checked?`, `defaultChecked?`, `onChange?`, `label?`, `disabled?`, `readOnly?`, `visible?`, `"aria-label"?` |
| `SelectBar<T>` | `options`, `value: T \| T[]`, `multiple?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `orientation?: "horizontal" \| "vertical"`, `renderOption?`, `disabled?`, `readOnly?`, `visible?`, `onChange` |
| `Chip` | `label?`, `variant?: UiVariant`, `severity?: UiSeverity`, `shade?: UiShade`, `size?: "xs" \| "sm" \| "md"`, `icon?`, `selected?`, `disabled?`, `removable?`, `removeChipTitle?`, `visible?`, `onRemove?` |
| `ChipList<T>` | `items`, `selectedValues?`, `multiple?`, `removable?`, `disabled?`, `variant?`, `severity?`, `shade?`, `size?`, `removeChipTitle?`, `renderItem?`, `visible?`, `onSelectChange?`, `onRemove?` |

## Pickers, sliders, and ratings

| Component | Key props |
| :--- | :--- |
| `DatePicker` | `value`, `multiple?`, `min?`, `max?`, `size?`, `inline?`, `showDays?`, `showTime?`, `timeOnly?`, `showSeconds?`, `hourFormat?`, `hoursStep?`, `minutesStep?`, `secondsStep?`, `navigationMode?`, `yearRange?`, `showCalendarWeek?`, `showButton?`, `showInput?`, `allowClear?`, `immediate?`, `dateFormat?`, `parseInput?`, `disabledDates?`, `dateRender?`, `footerTemplate?`, `disabled?`, `readOnly?`, `invalid?`, `visible?`, `onChange` |
| `DateRangePicker` | `value: DateRangeValue`, `min?`, `max?`, `displayMonths?`, `separator?`, `navigationMode?`, `inline?`, `allowClear?`, `showButton?`, `size?`, `dateFormat?`, `parseInput?`, `disabledDates?`, `dateRender?`, `footerTemplate?`, `disabled?`, `readOnly?`, `invalid?`, `visible?`, `onChange` |
| `TimeSpanPicker` | `value: TimeSpanValue`, `min?`, `max?`, `allowNegative?`, `fieldPrecision?`, `showDays?`, `showSeconds?`, `padTimeValues?`, `daysStep?`, `hoursStep?`, `minutesStep?`, `secondsStep?`, `millisecondsStep?`, `inline?`, `showPopupButton?`, `showConfirmationButton?`, `allowClear?`, `size?`, `format?`, `parseInput?`, `disabled?`, `readOnly?`, `invalid?`, `visible?`, `onChange` |
| `ColorPicker` | `value?`, `defaultValue?`, `onChange?`, `showHSV?`, `showRGBA?`, `showColors?`, `showButton?`, `showArrow?`, `buttonText?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `icon?`, `iconColor?`, `swatches?`, `disabled?`, `visible?`, `onOpen?`, `onClose?`, `children` (paired with `ColorPickerItem`) |
| `Slider` | `value`, `min?`, `max?`, `step?`, `disabled?`, `showValue?`, `onChange` |
| `Rating` | `value`, `stars?`, `readOnly?`, `disabled?`, `onChange` |

> Note: `DatePicker` and `DateRangePicker` always render a custom text input and calendar popup (native `<input type="date">` fallback has been removed; the deprecated `calendarPopup` prop is accepted as a no-op for compatibility).

## Rich editors, signatures, and file uploads

| Component | Key props |
| :--- | :--- |
| `HtmlEditor` | `value`, `onChange(html)`, `minHeight?`, `disabled?` |
| `MarkdownEditor` | `value`, `onChange`, `placeholder?`, `minHeight?`, `disabled?` |
| `SignaturePad` | `width?`, `height?`, `strokeColor?`, `strokeWidth?`, `disabled?`, `onChange?(dataUrl)` |
| `FileInput` | `value?: File \| null`, `accept?`, `disabled?`, `chooseLabel?`, `onChange` |
| `FileUpload` (`Upload.tsx`) | `multiple?`, `accept?`, `disabled?`, `chooseLabel?`, `uploadLabel?`, `onSelect?`, `onUpload?` |

## Form layout and coordination

| Component | Key props |
| :--- | :--- |
| `Login` | `defaultUsername?`, `usernameLabel?`, `passwordLabel?`, `allowRememberMe?`, `allowRegister?`, `allowResetPassword?`, `loading?`, `error?`, `header?`, `footer?`, `onLogin`, `onRegister?`, `onResetPassword?` |
| `Lookup<T>` | `items`, `value`, `getItemKey`, `getItemLabel`, `renderItem?`, `searchFilter?`, `title?`, `placeholder?`, `clearable?`, `disabled?`, `onChange` |
| `TemplateForm` | `onValidSubmit?`, `onInvalidSubmit?`, `children` (exposes `useTemplateForm()` context hook) |
| `FormField` | `label?`, `htmlFor?`, `required?`, `helperText?`, `error?`, `start?`, `end?`, `children` |
| `Fieldset` | `legend?`, `collapsible?`, `defaultCollapsed?`, `children` |
| `Label` | `required?`, `children` |
