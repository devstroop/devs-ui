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
| `TextBox` | `value?`, `mono?`, `invalid?`, `visible?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `leadingIcon?`, `trailing?`, `clearable?`, `clearLabel?`, `trim?`, `immediate?`, `ref?: Ref<HTMLInputElement>`, `onClear?`, `onChange?` |
| `TextArea` | `value?`, `mono?`, `invalid?`, `visible?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `rows?`, `cols?`, `immediate?`, `autoResize?`, `ref?: Ref<HTMLTextAreaElement>`, `onChange?` |
| `Password` | `value?`, `allowReveal?`, `invalid?`, `visible?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `immediate?`, `readOnly?`, `autoComplete?`, `showAriaLabel?`, `hideAriaLabel?`, `ref?: Ref<HTMLInputElement>`, `onChange?` |
| `Numeric` | `value?`, `min?`, `max?`, `step?`, `format?: "decimal" \| "currency" \| "percent"`, `formatValue?`, `currency?`, `locale?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `visible?`, `textAlign?`, `convertValue?`, `upAriaLabel?`, `downAriaLabel?`, `immediate?`, `showUpDown?`, `invalid?`, `ref?: Ref<HTMLInputElement>`, `onChange?` |
| `Mask` | `mask`, `value?`, `invalid?`, `visible?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `pattern?`, `characterPattern?`, `immediate?`, `ref?: Ref<HTMLInputElement>`, `onChange?` |
| `SecurityCode` | `value`, `count?`, `type?: "numeric" \| "alphanumeric" \| "password"`, `gap?`, `disabled?`, `readOnly?`, `visible?`, `ariaLabel?`, `inputAriaLabelFormat?`, `ref?: Ref<HTMLInputElement>`, `onChange` |
| `AutoComplete<T>` | `options?`, `value`, `selectedItem?`, `placeholder?`, `disabled?`, `readOnly?`, `visible?`, `minLength?`, `maxResults?`, `maxLength?`, `inputType?`, `filterDelay?`, `filterOperator?`, `filterCaseSensitivity?`, `openOnFocus?`, `multiline?`, `rows?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `clearable?`, `isLoading?`, `emptyTemplate?`, `loadingTemplate?`, `headerTemplate?`, `footerTemplate?`, `popupStyle?`, `loadData?`, `ref?: Ref<AutoCompleteHandle>`, `onSelectOption?`, `onSelectedItemChange?`, `onOpen?`, `onClose?`, `onChange` |
| `VirtualKeyboard` | `layout?: "qwerty" \| "qwertz" \| "azerty" \| "numeric"`, `type?: "inline" \| "popup"`, `placement?: "bottom" \| "top"`, `decimalSeparator?`, `customLayout?`, `defaultShifted?`, `visible?`, `ariaLabel?`, `backspaceAriaLabel?`, `enterAriaLabel?`, `shiftAriaLabel?`, `spaceAriaLabel?`, `tabAriaLabel?`, `clearAriaLabel?`, `closeAriaLabel?`, `ref?: Ref<HTMLDivElement>`, `onKey`, `onBackspace?`, `onEnter?`, `onTab?`, `onClear?`, `onClose?` |

## Dropdowns, chips, and choices

| Component | Key props |
| :--- | :--- |
| `DropDown<T>` | `options`, `value?`, `multiple?`, `values?`, `placeholder?`, `searchable?`, `searchText?`, `clearable?`, `disabled?`, `readOnly?`, `visible?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `openOnFocus?`, `clearSearchAfterSelection?`, `filterPlaceholder?`, `filterOperator?`, `filterCaseSensitivity?`, `filterDelay?`, `loadData?`, `isLoading?`, `allowSelectAll?`, `selectAllText?`, `chips?`, `maxSelectedLabels?`, `selectedItemsText?`, `separator?`, `editable?`, `headerTemplate?`, `footerTemplate?`, `emptyTemplate?`, `loadingTemplate?`, `showValueTemplateOnEmpty?`, `popupStyle?`, `isOptionEqual?`, `renderOption?`, `renderValue?`, `renderGroupHeader?`, `ref?: Ref<DropDownHandle>`, `onSearchTextChange?`, `onOpen?`, `onClose?`, `onChange?`, `onValuesChange?` |
| `DropDownDataGrid<T>` | `rows`, `columns` (`width?`, `sortable?`, `align?`, `sortValue?`), `getRowKey`, `getRowLabel`, `value?`, `multiple?`, `values?`, `clearable?`, `allowSelectAll?`, `selectAllText?`, `separator?`, `visible?`, `size?: "xs" \| "sm" \| "md" \| "lg"`, `allowSorting?`, `showSearch?`, `searchPlaceholder?`, `filterOperator?`, `filterCaseSensitivity?`, `filterDelay?`, `loadData?`, `isLoading?`, `loadingTemplate?`, `density?`, `gridLines?`, `chips?`, `maxSelectedLabels?`, `selectedItemsText?`, `renderValue?`, `headerTemplate?`, `emptyTemplate?`, `footerTemplate?`, `pageSize?`, `pageSizeOptions?`, `showPagingSummary?`, `popupStyle?`, `ref?: Ref<DropDownDataGridHandle>`, `onOpen?`, `onClose?`, `onChange?`, `onValuesChange?` |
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
| `Slider` | `value?`, `range?`, `rangeValue?`, `orientation?`, `min?`, `max?`, `step?`, `disabled?`, `readOnly?`, `visible?`, `showValue?`, `handleLabel?`, `minHandleLabel?`, `maxHandleLabel?`, `ref?: Ref<HTMLInputElement>`, `onChange?`, `onRangeChange?` |
| `Rating` | `value`, `stars?`, `cancel?`, `readOnly?`, `disabled?`, `visible?`, `ariaLabel?`, `clearAriaLabel?`, `rateAriaLabel?`, `ref?: Ref<HTMLDivElement>`, `onChange?` |

> Note: `DatePicker` and `DateRangePicker` always render a custom text input and calendar popup (native `<input type="date">` fallback has been removed; the deprecated `calendarPopup` prop is accepted as a no-op for compatibility).

## Rich editors, signatures, and file uploads

| Component | Key props |
| :--- | :--- |
| `HtmlEditor` | `value`, `onChange(html)`, `minHeight?`, `disabled?`, `readOnly?`, `visible?`, `showToolbar?`, `mode?: "design" \| "source"`, `defaultMode?`, `toolbarExtra?`, `ref?: Ref<HtmlEditorHandle>`, `onModeChange?`, `onExecute?`, `onPaste?`, `onUploadImage?` |
| `MarkdownEditor` | `value`, `onChange`, `placeholder?`, `minHeight?`, `rows?`, `disabled?`, `readOnly?`, `visible?`, `showToolbar?`, `mode?: "write" \| "preview" \| "split"`, `defaultMode?`, `toolbarExtra?`, `ref?: Ref<MarkdownEditorHandle>`, `onModeChange?`, `onExecute?` |
| `SignaturePad` | `value?`, `width?`, `height?`, `strokeColor?`, `strokeWidth?`, `disabled?`, `readOnly?`, `visible?`, `allowClear?`, `ariaLabel?`, `clearLabel?`, `clearAriaLabel?`, `ref?: Ref<SignaturePadHandle>`, `onChange?(dataUrl)` |
| `FileInput` | `value?: File \| null`, `fileName?`, `fileSize?`, `accept?`, `maxFileSize?`, `showImagePreview?`, `disabled?`, `readOnly?`, `visible?`, `chooseLabel?`, `deleteText?`, `imageAlt?`, `imageStyle?`, `maxWidth?`, `maxHeight?`, `ref?: Ref<HTMLInputElement>`, `onImageClick?`, `onFileMetaChange?`, `onChange`, `onError?` (also exports `readFileAsDataUrl`) |
| `FileUpload` (`Upload.tsx`) | `multiple?`, `accept?`, `maxFileSize?`, `allowedExtensions?`, `maxFileCount?`, `auto?`, `showFileList?`, `appendFiles?`, `progress?`, `showImagePreview?`, `disabled?`, `visible?`, `chooseLabel?`, `chooseTemplate?`, `uploadLabel?`, `deleteText?`, `icon?`, `iconColor?`, `ref?: Ref<UploadHandle>`, `onSelect?`, `onUpload?`, `onComplete?`, `onRejected?`, `onError?` |

## Form layout and coordination

| Component | Key props |
| :--- | :--- |
| `Login` | `username?`, `password?`, `rememberMe?`, `defaultUsername?`, `usernameLabel?`, `passwordLabel?`, `showLoginButton?`, `registerMessageText?`, `formFieldVariant?`, `autoComplete?`, `userRequired?`, `passwordRequired?`, `allowRememberMe?`, `allowRegister?`, `allowResetPassword?`, `loading?`, `visible?`, `error?`, `header?`, `footer?`, `ref?: Ref<HTMLFormElement>`, `onUsernameChange?`, `onPasswordChange?`, `onRememberMeChange?`, `onLogin`, `onRegister?`, `onResetPassword?` |
| `Lookup<T>` | `items`, `value`, `getItemKey`, `getItemLabel`, `renderItem?`, `searchFilter?`, `title?`, `placeholder?`, `clearable?`, `disabled?`, `readOnly?`, `visible?`, `ref?: Ref<HTMLDivElement>`, `onChange` |
| `TemplateForm` | `validateOnChange?`, `visible?`, `onValidSubmit?`, `onInvalidSubmit?(info)`, `onReset?`, `ref?: Ref<TemplateFormHandle>`, `children` (exposes `useTemplateForm()` context hook) |
| `FormField` | `label?`, `textTemplate?`, `htmlFor?`, `required?`, `disabled?`, `visible?`, `focusOnClick?`, `variant?`, `allowFloatingLabel?`, `hasValue?`, `helperText?`, `error?`, `start?`, `end?`, `ref?: Ref<HTMLDivElement>`, `children` |
| `Fieldset` | `legend?`, `collapsible?`, `collapsed?`, `defaultCollapsed?`, `visible?`, `icon?`, `iconColor?`, `headerTemplate?`, `summaryTemplate?`, `expandTitle?`, `collapseTitle?`, `expandAriaLabel?`, `collapseAriaLabel?`, `ref?: Ref<HTMLFieldSetElement>`, `onCollapsedChange?`, `onExpand?`, `onCollapse?`, `children` |
| `Label` | `text?`, `textStyle?`, `muted?`, `required?`, `visible?`, `ref?: Ref<HTMLLabelElement>`, `children?` |
