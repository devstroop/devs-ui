import type { ReactNode } from "react";
import type { PanelMenuItemData } from "../src";
import { OverviewPage } from "./pages/OverviewPage";
import { AiPromptPage } from "./pages/ai/AiPromptPage";
import { ChatPage } from "./pages/ai/ChatPage";
import { SpeechToTextButtonPage } from "./pages/ai/SpeechToTextButtonPage";
import { DataFilterPage } from "./pages/data/DataFilterPage";
import { DataGridPage } from "./pages/data/DataGridPage";
import { DataListPage } from "./pages/data/DataListPage";
import { DataSchedulerPage } from "./pages/data/DataSchedulerPage";
import { GanttPage } from "./pages/data/GanttPage";
import { ListBoxPage } from "./pages/data/ListBoxPage";
import { LogViewerPage } from "./pages/data/LogViewerPage";
import { MarkdownPage } from "./pages/data/MarkdownPage";
import { PagerPage } from "./pages/data/PagerPage";
import { PickListPage } from "./pages/data/PickListPage";
import { PivotPage } from "./pages/data/PivotPage";
import { SpreadsheetPage } from "./pages/data/SpreadsheetPage";
import { TablePage } from "./pages/data/TablePage";
import { TimelinePage } from "./pages/data/TimelinePage";
import { TreePage } from "./pages/data/TreePage";
import { AlertsPage } from "./pages/feedback/AlertsPage";
import { BadgesPage } from "./pages/feedback/BadgesPage";
import { EmptyStatePage } from "./pages/feedback/EmptyStatePage";
import { OverlayPage } from "./pages/feedback/OverlayPage";
import { OverlayPanelPage } from "./pages/feedback/OverlayPanelPage";
import { PopupPage } from "./pages/feedback/PopupPage";
import { ProgressBarCircularPage } from "./pages/feedback/ProgressBarCircularPage";
import { ProgressBarPage } from "./pages/feedback/ProgressBarPage";
import { ToastsPage } from "./pages/feedback/ToastsPage";
import { TooltipPage } from "./pages/feedback/TooltipPage";
import { AutoCompletePage } from "./pages/forms/AutoCompletePage";
import { ButtonPage } from "./pages/forms/ButtonPage";
import { CheckBoxPage } from "./pages/forms/CheckBoxPage";
import { ChipPage } from "./pages/forms/ChipPage";
import { ColorPickerPage } from "./pages/forms/ColorPickerPage";
import { DatePickerPage } from "./pages/forms/DatePickerPage";
import { DropDownDataGridPage } from "./pages/forms/DropDownDataGridPage";
import { DropDownPage } from "./pages/forms/DropDownPage";
import { FabPage } from "./pages/forms/FabPage";
import { FileInputPage } from "./pages/forms/FileInputPage";
import { FileUploadPage } from "./pages/forms/FileUploadPage";
import { HtmlEditorPage } from "./pages/forms/HtmlEditorPage";
import { LoginPage } from "./pages/forms/LoginPage";
import { LookupPage } from "./pages/forms/LookupPage";
import { MarkdownEditorPage } from "./pages/forms/MarkdownEditorPage";
import { MaskPage } from "./pages/forms/MaskPage";
import { NumericPage } from "./pages/forms/NumericPage";
import { PasswordPage } from "./pages/forms/PasswordPage";
import { RadioButtonListPage } from "./pages/forms/RadioButtonListPage";
import { RatingPage } from "./pages/forms/RatingPage";
import { SecurityCodePage } from "./pages/forms/SecurityCodePage";
import { SelectBarPage } from "./pages/forms/SelectBarPage";
import { SignaturePadPage } from "./pages/forms/SignaturePadPage";
import { SliderPage } from "./pages/forms/SliderPage";
import { SplitButtonPage } from "./pages/forms/SplitButtonPage";
import { SwitchPage } from "./pages/forms/SwitchPage";
import { TemplateFormPage } from "./pages/forms/TemplateFormPage";
import { TextAreaPage } from "./pages/forms/TextAreaPage";
import { TextBoxPage } from "./pages/forms/TextBoxPage";
import { TimeSpanPickerPage } from "./pages/forms/TimeSpanPickerPage";
import { ToggleButtonPage } from "./pages/forms/ToggleButtonPage";
import { ToolbarPage } from "./pages/forms/ToolbarPage";
import { VirtualKeyboardPage } from "./pages/forms/VirtualKeyboardPage";
import { AvatarPage } from "./pages/fundamentals/AvatarPage";
import { GravatarPage } from "./pages/fundamentals/GravatarPage";
import { HighlighterPage } from "./pages/fundamentals/HighlighterPage";
import { IconsPage } from "./pages/fundamentals/IconsPage";
import { ImagePage } from "./pages/fundamentals/ImagePage";
import { ShortcutPage } from "./pages/fundamentals/ShortcutPage";
import { SkeletonPage } from "./pages/fundamentals/SkeletonPage";
import { TypographyPage } from "./pages/fundamentals/TypographyPage";
import { CardsPage } from "./pages/layout/CardsPage";
import { CarouselPage } from "./pages/layout/CarouselPage";
import { DialogPage } from "./pages/layout/DialogPage";
import { DrawerPage } from "./pages/layout/DrawerPage";
import { DropZonePage } from "./pages/layout/DropZonePage";
import { ExpanderPage } from "./pages/layout/ExpanderPage";
import { GridPage } from "./pages/layout/GridPage";
import { PanelPage } from "./pages/layout/PanelPage";
import { SplitterPage } from "./pages/layout/SplitterPage";
import { StackPage } from "./pages/layout/StackPage";
import { TileLayoutPage } from "./pages/layout/TileLayoutPage";
import { AccordionPage } from "./pages/navigation/AccordionPage";
import { BreadcrumbPage } from "./pages/navigation/BreadcrumbPage";
import { ContextMenuPage } from "./pages/navigation/ContextMenuPage";
import { LinkPage } from "./pages/navigation/LinkPage";
import { MenuPage } from "./pages/navigation/MenuPage";
import { PanelMenuPage } from "./pages/navigation/PanelMenuPage";
import { ProfileMenuPage } from "./pages/navigation/ProfileMenuPage";
import { StepsPage } from "./pages/navigation/StepsPage";
import { TabsPage } from "./pages/navigation/TabsPage";
import { TocPage } from "./pages/navigation/TocPage";
import { CompareValidatorPage } from "./pages/validators/CompareValidatorPage";
import { CustomValidatorPage } from "./pages/validators/CustomValidatorPage";
import { DataAnnotationValidatorPage } from "./pages/validators/DataAnnotationValidatorPage";
import { EmailValidatorPage } from "./pages/validators/EmailValidatorPage";
import { LengthValidatorPage } from "./pages/validators/LengthValidatorPage";
import { NumericRangeValidatorPage } from "./pages/validators/NumericRangeValidatorPage";
import { RegexValidatorPage } from "./pages/validators/RegexValidatorPage";
import { RequiredValidatorPage } from "./pages/validators/RequiredValidatorPage";
import { ArcGaugePage } from "./pages/visualization/ArcGaugePage";
import { ChartPage } from "./pages/visualization/ChartPage";
import { RadialGaugePage } from "./pages/visualization/RadialGaugePage";
import { RangeNavigatorPage } from "./pages/visualization/RangeNavigatorPage";
import { SankeyPage } from "./pages/visualization/SankeyPage";
import { SparklinePage } from "./pages/visualization/SparklinePage";
import { SpiderPage } from "./pages/visualization/SpiderPage";

export interface PreviewRouteContext {
  onAction: (msg: string) => void;
  onNavigate: (key: string) => void;
}

export interface PreviewRoute {
  key: string;
  title: string;
  render: (ctx: PreviewRouteContext) => ReactNode;
}

function attachRouteHrefs(items: PanelMenuItemData[]): PanelMenuItemData[] {
  return items.map((item) =>
    item.items && item.items.length > 0
      ? { ...item, items: attachRouteHrefs(item.items) }
      : { ...item, href: `/${item.key}` },
  );
}

const RAW_PREVIEW_MENU: PanelMenuItemData[] = [
  { key: "overview", label: "Overview", icon: "home" },
  {
    key: "group-fundamentals",
    label: "Fundamentals",
    icon: "format_shapes",
    items: [
      { key: "fundamentals/typography", label: "Typography", icon: "title" },
      { key: "fundamentals/skeleton", label: "Skeleton", icon: "view_agenda" },
      { key: "fundamentals/icons", label: "Icons", icon: "interests" },
      { key: "fundamentals/image", label: "Image", icon: "image" },
      { key: "fundamentals/avatar", label: "Avatar", icon: "account_circle" },
      { key: "fundamentals/gravatar", label: "Gravatar", icon: "face" },
      { key: "fundamentals/highlighter", label: "Highlighter", icon: "ink_highlighter" },
      { key: "fundamentals/shortcut", label: "Shortcut", icon: "keyboard" },
    ],
  },
  {
    key: "group-layout",
    label: "Layout",
    icon: "grid_view",
    items: [
      { key: "layout/grid", label: "Grid", icon: "view_column" },
      { key: "layout/stack", label: "Stack", icon: "view_stream" },
      { key: "layout/cards", label: "Cards", icon: "crop_landscape" },
      { key: "layout/panel", label: "Panel", icon: "web_asset" },
      { key: "layout/expander", label: "Expander", icon: "expand_more" },
      { key: "layout/tile-layout", label: "TileLayout", icon: "dashboard" },
      { key: "layout/splitter", label: "Splitter", icon: "vertical_split" },
      { key: "layout/carousel", label: "Carousel", icon: "view_carousel" },
      { key: "layout/dropzone", label: "DropZone", icon: "upload_file" },
      { key: "layout/dialog", label: "Dialog", icon: "open_in_new" },
      { key: "layout/drawer", label: "Drawer", icon: "dock_to_right" },
    ],
  },
  {
    key: "group-feedback",
    label: "Feedback",
    icon: "notifications",
    items: [
      { key: "feedback/alerts", label: "Alerts", icon: "warning" },
      { key: "feedback/badges", label: "Badges", icon: "sell" },
      { key: "feedback/empty", label: "EmptyState", icon: "inbox" },
      { key: "feedback/progress-bar", label: "ProgressBar", icon: "linear_scale" },
      { key: "feedback/progress-bar-circular", label: "ProgressBarCircular", icon: "progress_activity" },
      { key: "feedback/tooltip", label: "Tooltip", icon: "chat_bubble" },
      { key: "feedback/popup", label: "Popup", icon: "web_asset" },
      { key: "feedback/overlay", label: "Overlay", icon: "layers" },
      { key: "feedback/overlay-panel", label: "OverlayPanel", icon: "wysiwyg" },
      { key: "feedback/toasts", label: "Toasts", icon: "campaign" },
    ],
  },
  {
    key: "group-navigation",
    label: "Navigation",
    icon: "alt_route",
    items: [
      { key: "navigation/menu", label: "Menu", icon: "menu" },
      { key: "navigation/panel-menu", label: "PanelMenu", icon: "list_alt" },
      { key: "navigation/profile-menu", label: "ProfileMenu", icon: "person" },
      { key: "navigation/context-menu", label: "ContextMenu", icon: "more_vert" },
      { key: "navigation/breadcrumb", label: "Breadcrumb", icon: "chevron_right" },
      { key: "navigation/link", label: "Link", icon: "link" },
      { key: "navigation/tabs", label: "Tabs", icon: "tab" },
      { key: "navigation/toc", label: "Toc", icon: "toc" },
      { key: "navigation/accordion", label: "Accordion", icon: "unfold_more" },
      { key: "navigation/steps", label: "Steps", icon: "checklist" },
    ],
  },
  {
    key: "group-data",
    label: "Data",
    icon: "table_chart",
    items: [
      { key: "data/data-grid", label: "DataGrid", icon: "table_rows" },
      { key: "data/data-filter", label: "DataFilter", icon: "filter_alt" },
      { key: "data/data-list", label: "DataList", icon: "view_list" },
      { key: "data/pager", label: "Pager", icon: "last_page" },
      { key: "data/pick-list", label: "PickList", icon: "compare_arrows" },
      { key: "data/table", label: "Table", icon: "grid_on" },
      { key: "data/tree", label: "Tree", icon: "account_tree" },
      { key: "data/scheduler", label: "Scheduler", icon: "calendar_month" },
      { key: "data/pivot", label: "Pivot", icon: "pivot_table_chart" },
      { key: "data/gantt", label: "Gantt", icon: "view_timeline" },
      { key: "data/spreadsheet", label: "Spreadsheet", icon: "grid_on" },
      { key: "data/markdown", label: "Markdown", icon: "article" },
      { key: "data/log-viewer", label: "LogViewer", icon: "terminal" },
    ],
  },
  {
    key: "group-forms",
    label: "Forms",
    icon: "tune",
    items: [
      { key: "forms/button", label: "Button", icon: "smart_button" },
      { key: "forms/split-button", label: "SplitButton", icon: "arrow_drop_down_circle" },
      { key: "forms/toggle-button", label: "ToggleButton", icon: "toggle_on" },
      { key: "forms/toolbar", label: "Toolbar", icon: "build" },
      { key: "forms/fab", label: "Fab", icon: "add_circle" },
      { key: "forms/text-box", label: "TextBox", icon: "edit" },
      { key: "forms/text-area", label: "TextArea", icon: "notes" },
      { key: "forms/password", label: "Password", icon: "password" },
      { key: "forms/numeric", label: "Numeric", icon: "123" },
      { key: "forms/mask", label: "Mask", icon: "pin" },
      { key: "forms/auto-complete", label: "AutoComplete", icon: "search" },
      { key: "forms/drop-down", label: "DropDown", icon: "arrow_drop_down" },
      { key: "forms/drop-down-data-grid", label: "DropDownDataGrid", icon: "table_view" },
      { key: "forms/list-box", label: "ListBox", icon: "format_list_bulleted" },
      { key: "forms/check-box", label: "CheckBox", icon: "check_box" },
      { key: "forms/radio-button-list", label: "RadioButtonList", icon: "radio_button_checked" },
      { key: "forms/switch", label: "Switch", icon: "toggle_off" },
      { key: "forms/select-bar", label: "SelectBar", icon: "view_week" },
      { key: "forms/chips", label: "Chip", icon: "label" },
      { key: "forms/slider", label: "Slider", icon: "sliders" },
      { key: "forms/rating", label: "Rating", icon: "star" },
      { key: "forms/color-picker", label: "ColorPicker", icon: "palette" },
      { key: "forms/security-code", label: "SecurityCode", icon: "key" },
      { key: "forms/date-picker", label: "DatePicker", icon: "calendar_today" },
      { key: "forms/time-span-picker", label: "TimeSpanPicker", icon: "schedule" },
      { key: "forms/file-input", label: "FileInput", icon: "attach_file" },
      { key: "forms/file-upload", label: "FileUpload", icon: "cloud_upload" },
      { key: "forms/html-editor", label: "HtmlEditor", icon: "code" },
      { key: "forms/markdown-editor", label: "MarkdownEditor", icon: "edit_note" },
      { key: "forms/signature-pad", label: "SignaturePad", icon: "draw" },
      { key: "forms/login", label: "Login", icon: "login" },
      { key: "forms/lookup", label: "Lookup", icon: "manage_search" },
      { key: "forms/template-form", label: "TemplateForm", icon: "assignment" },
      { key: "forms/virtual-keyboard", label: "VirtualKeyboard", icon: "keyboard" },
    ],
  },
  {
    key: "group-validators",
    label: "Validators",
    icon: "verified_user",
    items: [
      { key: "validators/compare-validator", label: "CompareValidator", icon: "compare_arrows" },
      { key: "validators/custom-validator", label: "CustomValidator", icon: "code" },
      { key: "validators/data-annotation-validator", label: "DataAnnotationValidator", icon: "rule" },
      { key: "validators/email-validator", label: "EmailValidator", icon: "mail" },
      { key: "validators/length-validator", label: "LengthValidator", icon: "straighten" },
      { key: "validators/numeric-range-validator", label: "NumericRangeValidator", icon: "123" },
      { key: "validators/regex-validator", label: "RegexValidator", icon: "regular_expression" },
      { key: "validators/required-validator", label: "RequiredValidator", icon: "priority_high" },
    ],
  },
  {
    key: "group-visualization",
    label: "Visualization",
    icon: "monitoring",
    items: [
      { key: "visualization/chart", label: "Chart", icon: "bar_chart" },
      { key: "visualization/sparkline", label: "Sparkline", icon: "show_chart" },
      { key: "visualization/arc-gauge", label: "ArcGauge", icon: "speed" },
      { key: "visualization/radial-gauge", label: "RadialGauge", icon: "donut_large" },
      { key: "visualization/range-navigator", label: "RangeNavigator", icon: "linear_scale" },
      { key: "visualization/sankey", label: "Sankey", icon: "schema" },
      { key: "visualization/spider", label: "Spider", icon: "radar" },
      { key: "visualization/timeline", label: "Timeline", icon: "timeline" },
    ],
  },
  {
    key: "group-ai",
    label: "AI",
    icon: "auto_awesome",
    items: [
      { key: "ai/chat", label: "Chat", icon: "forum" },
      { key: "ai/ai-prompt", label: "AiPrompt", icon: "auto_fix_high" },
      { key: "ai/speech-to-text", label: "SpeechToTextButton", icon: "mic" },
    ],
  },
];

export const PREVIEW_MENU: PanelMenuItemData[] = attachRouteHrefs(RAW_PREVIEW_MENU);

export const DEFAULT_EXPANDED_KEYS: string[] = [];

export const PREVIEW_ROUTES: Record<string, PreviewRoute> = {
  overview: {
    key: "overview",
    title: "Overview",
    render: ({ onNavigate }) => (
      <OverviewPage menuItems={PREVIEW_MENU} onNavigate={onNavigate} />
    ),
  },
  "fundamentals/typography": {
    key: "fundamentals/typography",
    title: "Typography",
    render: () => <TypographyPage />,
  },
  "fundamentals/skeleton": {
    key: "fundamentals/skeleton",
    title: "Skeleton",
    render: () => <SkeletonPage />,
  },
  "fundamentals/icons": {
    key: "fundamentals/icons",
    title: "Icons",
    render: ({ onAction }) => <IconsPage onAction={onAction} />,
  },
  "fundamentals/image": {
    key: "fundamentals/image",
    title: "Image",
    render: () => <ImagePage />,
  },
  "fundamentals/avatar": {
    key: "fundamentals/avatar",
    title: "Avatar",
    render: () => <AvatarPage />,
  },
  "fundamentals/gravatar": {
    key: "fundamentals/gravatar",
    title: "Gravatar",
    render: () => <GravatarPage />,
  },
  "fundamentals/highlighter": {
    key: "fundamentals/highlighter",
    title: "Highlighter",
    render: () => <HighlighterPage />,
  },
  "fundamentals/shortcut": {
    key: "fundamentals/shortcut",
    title: "Shortcut",
    render: ({ onAction }) => <ShortcutPage onAction={onAction} />,
  },
  "layout/grid": {
    key: "layout/grid",
    title: "Grid",
    render: () => <GridPage />,
  },
  "layout/stack": {
    key: "layout/stack",
    title: "Stack",
    render: () => <StackPage />,
  },
  "layout/cards": {
    key: "layout/cards",
    title: "Cards",
    render: () => <CardsPage />,
  },
  "layout/panel": {
    key: "layout/panel",
    title: "Panel",
    render: ({ onAction }) => <PanelPage onAction={onAction} />,
  },
  "layout/expander": {
    key: "layout/expander",
    title: "Expander",
    render: () => <ExpanderPage />,
  },
  "layout/tile-layout": {
    key: "layout/tile-layout",
    title: "TileLayout",
    render: () => <TileLayoutPage />,
  },
  "layout/splitter": {
    key: "layout/splitter",
    title: "Splitter",
    render: () => <SplitterPage />,
  },
  "layout/carousel": {
    key: "layout/carousel",
    title: "Carousel",
    render: () => <CarouselPage />,
  },
  "layout/dropzone": {
    key: "layout/dropzone",
    title: "DropZone",
    render: ({ onAction }) => <DropZonePage onAction={onAction} />,
  },
  "layout/dialog": {
    key: "layout/dialog",
    title: "Dialog",
    render: ({ onAction }) => <DialogPage onAction={onAction} />,
  },
  "layout/drawer": {
    key: "layout/drawer",
    title: "Drawer",
    render: () => <DrawerPage />,
  },
  "feedback/alerts": {
    key: "feedback/alerts",
    title: "Alerts",
    render: ({ onAction }) => <AlertsPage onAction={onAction} />,
  },
  "feedback/badges": {
    key: "feedback/badges",
    title: "Badges",
    render: () => <BadgesPage />,
  },
  "feedback/empty": {
    key: "feedback/empty",
    title: "EmptyState",
    render: ({ onAction }) => <EmptyStatePage onAction={onAction} />,
  },
  "feedback/progress-bar": {
    key: "feedback/progress-bar",
    title: "ProgressBar",
    render: () => <ProgressBarPage />,
  },
  "feedback/progress-bar-circular": {
    key: "feedback/progress-bar-circular",
    title: "ProgressBarCircular",
    render: () => <ProgressBarCircularPage />,
  },
  "feedback/tooltip": {
    key: "feedback/tooltip",
    title: "Tooltip",
    render: () => <TooltipPage />,
  },
  "feedback/popup": {
    key: "feedback/popup",
    title: "Popup",
    render: () => <PopupPage />,
  },
  "feedback/overlay": {
    key: "feedback/overlay",
    title: "Overlay",
    render: () => <OverlayPage />,
  },
  "feedback/overlay-panel": {
    key: "feedback/overlay-panel",
    title: "OverlayPanel",
    render: ({ onAction }) => <OverlayPanelPage onAction={onAction} />,
  },
  "feedback/toasts": {
    key: "feedback/toasts",
    title: "Toasts",
    render: ({ onAction }) => <ToastsPage onAction={onAction} />,
  },
  "navigation/menu": {
    key: "navigation/menu",
    title: "Menu",
    render: ({ onAction }) => <MenuPage onAction={onAction} />,
  },
  "navigation/panel-menu": {
    key: "navigation/panel-menu",
    title: "PanelMenu",
    render: ({ onAction }) => <PanelMenuPage onAction={onAction} />,
  },
  "navigation/profile-menu": {
    key: "navigation/profile-menu",
    title: "ProfileMenu",
    render: ({ onAction }) => <ProfileMenuPage onAction={onAction} />,
  },
  "navigation/context-menu": {
    key: "navigation/context-menu",
    title: "ContextMenu",
    render: ({ onAction }) => <ContextMenuPage onAction={onAction} />,
  },
  "navigation/breadcrumb": {
    key: "navigation/breadcrumb",
    title: "Breadcrumb",
    render: ({ onAction }) => <BreadcrumbPage onAction={onAction} />,
  },
  "navigation/link": {
    key: "navigation/link",
    title: "Link",
    render: ({ onAction }) => <LinkPage onAction={onAction} />,
  },
  "navigation/tabs": {
    key: "navigation/tabs",
    title: "Tabs",
    render: ({ onAction }) => <TabsPage onAction={onAction} />,
  },
  "navigation/toc": {
    key: "navigation/toc",
    title: "Toc",
    render: ({ onAction }) => <TocPage onAction={onAction} />,
  },
  "navigation/accordion": {
    key: "navigation/accordion",
    title: "Accordion",
    render: () => <AccordionPage />,
  },
  "navigation/steps": {
    key: "navigation/steps",
    title: "Steps",
    render: ({ onAction }) => <StepsPage onAction={onAction} />,
  },
  "data/data-grid": {
    key: "data/data-grid",
    title: "DataGrid",
    render: ({ onAction }) => <DataGridPage onAction={onAction} />,
  },
  "data/data-filter": {
    key: "data/data-filter",
    title: "DataFilter",
    render: () => <DataFilterPage />,
  },
  "data/data-list": {
    key: "data/data-list",
    title: "DataList",
    render: () => <DataListPage />,
  },
  "data/pager": {
    key: "data/pager",
    title: "Pager",
    render: () => <PagerPage />,
  },
  "data/pick-list": {
    key: "data/pick-list",
    title: "PickList",
    render: ({ onAction }) => <PickListPage onAction={onAction} />,
  },
  "data/table": {
    key: "data/table",
    title: "Table",
    render: () => <TablePage />,
  },
  "data/tree": {
    key: "data/tree",
    title: "Tree",
    render: ({ onAction }) => <TreePage onAction={onAction} />,
  },
  "data/scheduler": {
    key: "data/scheduler",
    title: "Scheduler",
    render: ({ onAction }) => <DataSchedulerPage onAction={onAction} />,
  },
  "data/pivot": {
    key: "data/pivot",
    title: "Pivot",
    render: () => <PivotPage />,
  },
  "data/gantt": {
    key: "data/gantt",
    title: "Gantt",
    render: ({ onAction }) => <GanttPage onAction={onAction} />,
  },
  "data/spreadsheet": {
    key: "data/spreadsheet",
    title: "Spreadsheet",
    render: () => <SpreadsheetPage />,
  },
  "data/markdown": {
    key: "data/markdown",
    title: "Markdown",
    render: () => <MarkdownPage />,
  },
  "data/log-viewer": {
    key: "data/log-viewer",
    title: "LogViewer",
    render: () => <LogViewerPage />,
  },
  "forms/button": {
    key: "forms/button",
    title: "Button",
    render: ({ onAction }) => <ButtonPage onAction={onAction} />,
  },
  "forms/split-button": {
    key: "forms/split-button",
    title: "SplitButton",
    render: ({ onAction }) => <SplitButtonPage onAction={onAction} />,
  },
  "forms/toggle-button": {
    key: "forms/toggle-button",
    title: "ToggleButton",
    render: () => <ToggleButtonPage />,
  },
  "forms/toolbar": {
    key: "forms/toolbar",
    title: "Toolbar",
    render: ({ onAction }) => <ToolbarPage onAction={onAction} />,
  },
  "forms/fab": {
    key: "forms/fab",
    title: "Fab",
    render: ({ onAction }) => <FabPage onAction={onAction} />,
  },
  "forms/text-box": {
    key: "forms/text-box",
    title: "TextBox",
    render: () => <TextBoxPage />,
  },
  "forms/text-area": {
    key: "forms/text-area",
    title: "TextArea",
    render: () => <TextAreaPage />,
  },
  "forms/password": {
    key: "forms/password",
    title: "Password",
    render: () => <PasswordPage />,
  },
  "forms/numeric": {
    key: "forms/numeric",
    title: "Numeric",
    render: () => <NumericPage />,
  },
  "forms/mask": {
    key: "forms/mask",
    title: "Mask",
    render: () => <MaskPage />,
  },
  "forms/auto-complete": {
    key: "forms/auto-complete",
    title: "AutoComplete",
    render: () => <AutoCompletePage />,
  },
  "forms/drop-down": {
    key: "forms/drop-down",
    title: "DropDown",
    render: () => <DropDownPage />,
  },
  "forms/drop-down-data-grid": {
    key: "forms/drop-down-data-grid",
    title: "DropDownDataGrid",
    render: () => <DropDownDataGridPage />,
  },
  "forms/list-box": {
    key: "forms/list-box",
    title: "ListBox",
    render: ({ onAction }) => <ListBoxPage onAction={onAction} />,
  },
  "forms/check-box": {
    key: "forms/check-box",
    title: "CheckBox",
    render: () => <CheckBoxPage />,
  },
  "forms/radio-button-list": {
    key: "forms/radio-button-list",
    title: "RadioButtonList",
    render: () => <RadioButtonListPage />,
  },
  "forms/switch": {
    key: "forms/switch",
    title: "Switch",
    render: () => <SwitchPage />,
  },
  "forms/select-bar": {
    key: "forms/select-bar",
    title: "SelectBar",
    render: () => <SelectBarPage />,
  },
  "forms/chips": {
    key: "forms/chips",
    title: "Chip",
    render: () => <ChipPage />,
  },
  "forms/slider": {
    key: "forms/slider",
    title: "Slider",
    render: () => <SliderPage />,
  },
  "forms/rating": {
    key: "forms/rating",
    title: "Rating",
    render: () => <RatingPage />,
  },
  "forms/color-picker": {
    key: "forms/color-picker",
    title: "ColorPicker",
    render: () => <ColorPickerPage />,
  },
  "forms/security-code": {
    key: "forms/security-code",
    title: "SecurityCode",
    render: () => <SecurityCodePage />,
  },
  "forms/date-picker": {
    key: "forms/date-picker",
    title: "DatePicker",
    render: () => <DatePickerPage />,
  },
  "forms/time-span-picker": {
    key: "forms/time-span-picker",
    title: "TimeSpanPicker",
    render: () => <TimeSpanPickerPage />,
  },
  "forms/file-input": {
    key: "forms/file-input",
    title: "FileInput",
    render: () => <FileInputPage />,
  },
  "forms/file-upload": {
    key: "forms/file-upload",
    title: "FileUpload",
    render: ({ onAction }) => <FileUploadPage onAction={onAction} />,
  },
  "forms/html-editor": {
    key: "forms/html-editor",
    title: "HtmlEditor",
    render: () => <HtmlEditorPage />,
  },
  "forms/markdown-editor": {
    key: "forms/markdown-editor",
    title: "MarkdownEditor",
    render: () => <MarkdownEditorPage />,
  },
  "forms/signature-pad": {
    key: "forms/signature-pad",
    title: "SignaturePad",
    render: ({ onAction }) => <SignaturePadPage onAction={onAction} />,
  },
  "forms/login": {
    key: "forms/login",
    title: "Login",
    render: ({ onAction }) => <LoginPage onAction={onAction} />,
  },
  "forms/lookup": {
    key: "forms/lookup",
    title: "Lookup",
    render: () => <LookupPage />,
  },
  "forms/template-form": {
    key: "forms/template-form",
    title: "TemplateForm",
    render: ({ onAction }) => <TemplateFormPage onAction={onAction} />,
  },
  "forms/virtual-keyboard": {
    key: "forms/virtual-keyboard",
    title: "VirtualKeyboard",
    render: ({ onAction }) => <VirtualKeyboardPage onAction={onAction} />,
  },
  "validators/compare-validator": {
    key: "validators/compare-validator",
    title: "CompareValidator",
    render: ({ onAction }) => <CompareValidatorPage onAction={onAction} />,
  },
  "validators/custom-validator": {
    key: "validators/custom-validator",
    title: "CustomValidator",
    render: ({ onAction }) => <CustomValidatorPage onAction={onAction} />,
  },
  "validators/data-annotation-validator": {
    key: "validators/data-annotation-validator",
    title: "DataAnnotationValidator",
    render: ({ onAction }) => <DataAnnotationValidatorPage onAction={onAction} />,
  },
  "validators/email-validator": {
    key: "validators/email-validator",
    title: "EmailValidator",
    render: ({ onAction }) => <EmailValidatorPage onAction={onAction} />,
  },
  "validators/length-validator": {
    key: "validators/length-validator",
    title: "LengthValidator",
    render: ({ onAction }) => <LengthValidatorPage onAction={onAction} />,
  },
  "validators/numeric-range-validator": {
    key: "validators/numeric-range-validator",
    title: "NumericRangeValidator",
    render: ({ onAction }) => <NumericRangeValidatorPage onAction={onAction} />,
  },
  "validators/regex-validator": {
    key: "validators/regex-validator",
    title: "RegexValidator",
    render: ({ onAction }) => <RegexValidatorPage onAction={onAction} />,
  },
  "validators/required-validator": {
    key: "validators/required-validator",
    title: "RequiredValidator",
    render: ({ onAction }) => <RequiredValidatorPage onAction={onAction} />,
  },
  "visualization/chart": {
    key: "visualization/chart",
    title: "Chart",
    render: () => <ChartPage />,
  },
  "visualization/sparkline": {
    key: "visualization/sparkline",
    title: "Sparkline",
    render: () => <SparklinePage />,
  },
  "visualization/arc-gauge": {
    key: "visualization/arc-gauge",
    title: "ArcGauge",
    render: () => <ArcGaugePage />,
  },
  "visualization/radial-gauge": {
    key: "visualization/radial-gauge",
    title: "RadialGauge",
    render: () => <RadialGaugePage />,
  },
  "visualization/range-navigator": {
    key: "visualization/range-navigator",
    title: "RangeNavigator",
    render: () => <RangeNavigatorPage />,
  },
  "visualization/sankey": {
    key: "visualization/sankey",
    title: "Sankey",
    render: () => <SankeyPage />,
  },
  "visualization/spider": {
    key: "visualization/spider",
    title: "Spider",
    render: () => <SpiderPage />,
  },
  "visualization/timeline": {
    key: "visualization/timeline",
    title: "Timeline",
    render: () => <TimelinePage />,
  },
  "ai/chat": {
    key: "ai/chat",
    title: "Chat",
    render: () => <ChatPage />,
  },
  "ai/ai-prompt": {
    key: "ai/ai-prompt",
    title: "AiPrompt",
    render: ({ onAction }) => <AiPromptPage onAction={onAction} />,
  },
  "ai/speech-to-text": {
    key: "ai/speech-to-text",
    title: "SpeechToTextButton",
    render: ({ onAction }) => <SpeechToTextButtonPage onAction={onAction} />,
  },
};
