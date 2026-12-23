import { lazy, type ReactNode } from "react";
import type { PanelMenuItemData } from "../src";
import { withBasePath } from "./basePath";
import { DOCS_MENU_GROUP, DOC_ENTRIES } from "./pages/docs/docsRegistry";
const DocPage = lazy(() => import("./pages/docs/DocPage").then((m) => ({ default: m.DocPage })));
const OverviewPage = lazy(() => import("./pages/OverviewPage").then((m) => ({ default: m.OverviewPage })));
const AiPromptPage = lazy(() => import("./pages/ai/AiPromptPage").then((m) => ({ default: m.AiPromptPage })));
const ChatPage = lazy(() => import("./pages/ai/ChatPage").then((m) => ({ default: m.ChatPage })));
const SpeechToTextButtonPage = lazy(() => import("./pages/ai/SpeechToTextButtonPage").then((m) => ({ default: m.SpeechToTextButtonPage })));
const DataFilterPage = lazy(() => import("./pages/data/DataFilterPage").then((m) => ({ default: m.DataFilterPage })));
const DataGridPage = lazy(() => import("./pages/data/DataGridPage").then((m) => ({ default: m.DataGridPage })));
const DataListPage = lazy(() => import("./pages/data/DataListPage").then((m) => ({ default: m.DataListPage })));
const DataSchedulerPage = lazy(() => import("./pages/data/DataSchedulerPage").then((m) => ({ default: m.DataSchedulerPage })));
const GanttPage = lazy(() => import("./pages/data/GanttPage").then((m) => ({ default: m.GanttPage })));
const ListBoxPage = lazy(() => import("./pages/data/ListBoxPage").then((m) => ({ default: m.ListBoxPage })));
const LogViewerPage = lazy(() => import("./pages/data/LogViewerPage").then((m) => ({ default: m.LogViewerPage })));
const MarkdownPage = lazy(() => import("./pages/data/MarkdownPage").then((m) => ({ default: m.MarkdownPage })));
const PagerPage = lazy(() => import("./pages/data/PagerPage").then((m) => ({ default: m.PagerPage })));
const PickListPage = lazy(() => import("./pages/data/PickListPage").then((m) => ({ default: m.PickListPage })));
const PivotPage = lazy(() => import("./pages/data/PivotPage").then((m) => ({ default: m.PivotPage })));
const SpreadsheetPage = lazy(() => import("./pages/data/SpreadsheetPage").then((m) => ({ default: m.SpreadsheetPage })));
const TablePage = lazy(() => import("./pages/data/TablePage").then((m) => ({ default: m.TablePage })));
const TimelinePage = lazy(() => import("./pages/data/TimelinePage").then((m) => ({ default: m.TimelinePage })));
const TreePage = lazy(() => import("./pages/data/TreePage").then((m) => ({ default: m.TreePage })));
const AlertsPage = lazy(() => import("./pages/feedback/AlertsPage").then((m) => ({ default: m.AlertsPage })));
const BadgesPage = lazy(() => import("./pages/feedback/BadgesPage").then((m) => ({ default: m.BadgesPage })));
const EmptyStatePage = lazy(() => import("./pages/feedback/EmptyStatePage").then((m) => ({ default: m.EmptyStatePage })));
const OverlayPage = lazy(() => import("./pages/feedback/OverlayPage").then((m) => ({ default: m.OverlayPage })));
const OverlayPanelPage = lazy(() => import("./pages/feedback/OverlayPanelPage").then((m) => ({ default: m.OverlayPanelPage })));
const PopupPage = lazy(() => import("./pages/feedback/PopupPage").then((m) => ({ default: m.PopupPage })));
const ProgressBarCircularPage = lazy(() => import("./pages/feedback/ProgressBarCircularPage").then((m) => ({ default: m.ProgressBarCircularPage })));
const ProgressBarPage = lazy(() => import("./pages/feedback/ProgressBarPage").then((m) => ({ default: m.ProgressBarPage })));
const ToastsPage = lazy(() => import("./pages/feedback/ToastsPage").then((m) => ({ default: m.ToastsPage })));
const TooltipPage = lazy(() => import("./pages/feedback/TooltipPage").then((m) => ({ default: m.TooltipPage })));
const AutoCompletePage = lazy(() => import("./pages/forms/AutoCompletePage").then((m) => ({ default: m.AutoCompletePage })));
const ButtonGroupPage = lazy(() => import("./pages/forms/ButtonGroupPage").then((m) => ({ default: m.ButtonGroupPage })));
const ButtonPage = lazy(() => import("./pages/forms/ButtonPage").then((m) => ({ default: m.ButtonPage })));
const CheckBoxListPage = lazy(() => import("./pages/forms/CheckBoxListPage").then((m) => ({ default: m.CheckBoxListPage })));
const CheckBoxPage = lazy(() => import("./pages/forms/CheckBoxPage").then((m) => ({ default: m.CheckBoxPage })));
const ChipListPage = lazy(() => import("./pages/forms/ChipListPage").then((m) => ({ default: m.ChipListPage })));
const ChipPage = lazy(() => import("./pages/forms/ChipPage").then((m) => ({ default: m.ChipPage })));
const ColorPickerPage = lazy(() => import("./pages/forms/ColorPickerPage").then((m) => ({ default: m.ColorPickerPage })));
const DatePickerPage = lazy(() => import("./pages/forms/DatePickerPage").then((m) => ({ default: m.DatePickerPage })));
const DateRangePickerPage = lazy(() => import("./pages/forms/DateRangePickerPage").then((m) => ({ default: m.DateRangePickerPage })));
const DropDownDataGridPage = lazy(() => import("./pages/forms/DropDownDataGridPage").then((m) => ({ default: m.DropDownDataGridPage })));
const DropDownPage = lazy(() => import("./pages/forms/DropDownPage").then((m) => ({ default: m.DropDownPage })));
const FabMenuPage = lazy(() => import("./pages/forms/FabMenuPage").then((m) => ({ default: m.FabMenuPage })));
const FabPage = lazy(() => import("./pages/forms/FabPage").then((m) => ({ default: m.FabPage })));
const FileInputPage = lazy(() => import("./pages/forms/FileInputPage").then((m) => ({ default: m.FileInputPage })));
const FileUploadPage = lazy(() => import("./pages/forms/FileUploadPage").then((m) => ({ default: m.FileUploadPage })));
const HtmlEditorPage = lazy(() => import("./pages/forms/HtmlEditorPage").then((m) => ({ default: m.HtmlEditorPage })));
const LoginPage = lazy(() => import("./pages/forms/LoginPage").then((m) => ({ default: m.LoginPage })));
const LookupPage = lazy(() => import("./pages/forms/LookupPage").then((m) => ({ default: m.LookupPage })));
const MarkdownEditorPage = lazy(() => import("./pages/forms/MarkdownEditorPage").then((m) => ({ default: m.MarkdownEditorPage })));
const MaskPage = lazy(() => import("./pages/forms/MaskPage").then((m) => ({ default: m.MaskPage })));
const NumericPage = lazy(() => import("./pages/forms/NumericPage").then((m) => ({ default: m.NumericPage })));
const PasswordPage = lazy(() => import("./pages/forms/PasswordPage").then((m) => ({ default: m.PasswordPage })));
const RadioButtonListPage = lazy(() => import("./pages/forms/RadioButtonListPage").then((m) => ({ default: m.RadioButtonListPage })));
const RatingPage = lazy(() => import("./pages/forms/RatingPage").then((m) => ({ default: m.RatingPage })));
const SecurityCodePage = lazy(() => import("./pages/forms/SecurityCodePage").then((m) => ({ default: m.SecurityCodePage })));
const SelectBarPage = lazy(() => import("./pages/forms/SelectBarPage").then((m) => ({ default: m.SelectBarPage })));
const SignaturePadPage = lazy(() => import("./pages/forms/SignaturePadPage").then((m) => ({ default: m.SignaturePadPage })));
const SliderPage = lazy(() => import("./pages/forms/SliderPage").then((m) => ({ default: m.SliderPage })));
const SplitButtonPage = lazy(() => import("./pages/forms/SplitButtonPage").then((m) => ({ default: m.SplitButtonPage })));
const SwitchPage = lazy(() => import("./pages/forms/SwitchPage").then((m) => ({ default: m.SwitchPage })));
const TemplateFormPage = lazy(() => import("./pages/forms/TemplateFormPage").then((m) => ({ default: m.TemplateFormPage })));
const TextAreaPage = lazy(() => import("./pages/forms/TextAreaPage").then((m) => ({ default: m.TextAreaPage })));
const TextBoxPage = lazy(() => import("./pages/forms/TextBoxPage").then((m) => ({ default: m.TextBoxPage })));
const TimeSpanPickerPage = lazy(() => import("./pages/forms/TimeSpanPickerPage").then((m) => ({ default: m.TimeSpanPickerPage })));
const ToggleButtonPage = lazy(() => import("./pages/forms/ToggleButtonPage").then((m) => ({ default: m.ToggleButtonPage })));
const ToolbarPage = lazy(() => import("./pages/forms/ToolbarPage").then((m) => ({ default: m.ToolbarPage })));
const VirtualKeyboardPage = lazy(() => import("./pages/forms/VirtualKeyboardPage").then((m) => ({ default: m.VirtualKeyboardPage })));
const AppearanceTogglePage = lazy(() => import("./pages/fundamentals/AppearanceTogglePage").then((m) => ({ default: m.AppearanceTogglePage })));
const AvatarPage = lazy(() => import("./pages/fundamentals/AvatarPage").then((m) => ({ default: m.AvatarPage })));
const BordersPage = lazy(() => import("./pages/fundamentals/BordersPage").then((m) => ({ default: m.BordersPage })));
const BreakpointsPage = lazy(() => import("./pages/fundamentals/BreakpointsPage").then((m) => ({ default: m.BreakpointsPage })));
const DisplayPage = lazy(() => import("./pages/fundamentals/DisplayPage").then((m) => ({ default: m.DisplayPage })));
const OverflowPage = lazy(() => import("./pages/fundamentals/OverflowPage").then((m) => ({ default: m.OverflowPage })));
const SizingPage = lazy(() => import("./pages/fundamentals/SizingPage").then((m) => ({ default: m.SizingPage })));
const ShadowsPage = lazy(() => import("./pages/fundamentals/ShadowsPage").then((m) => ({ default: m.ShadowsPage })));
const SpacingPage = lazy(() => import("./pages/fundamentals/SpacingPage").then((m) => ({ default: m.SpacingPage })));
const ThemesPage = lazy(() => import("./pages/fundamentals/ThemesPage").then((m) => ({ default: m.ThemesPage })));
const ColorsPage = lazy(() => import("./pages/fundamentals/ColorsPage").then((m) => ({ default: m.ColorsPage })));
const GravatarPage = lazy(() => import("./pages/fundamentals/GravatarPage").then((m) => ({ default: m.GravatarPage })));
const HighlighterPage = lazy(() => import("./pages/fundamentals/HighlighterPage").then((m) => ({ default: m.HighlighterPage })));
const IconsPage = lazy(() => import("./pages/fundamentals/IconsPage").then((m) => ({ default: m.IconsPage })));
const ImagePage = lazy(() => import("./pages/fundamentals/ImagePage").then((m) => ({ default: m.ImagePage })));
const MediaQueryPage = lazy(() => import("./pages/fundamentals/MediaQueryPage").then((m) => ({ default: m.MediaQueryPage })));
const ShortcutPage = lazy(() => import("./pages/fundamentals/ShortcutPage").then((m) => ({ default: m.ShortcutPage })));
const SkeletonPage = lazy(() => import("./pages/fundamentals/SkeletonPage").then((m) => ({ default: m.SkeletonPage })));
const TypographyPage = lazy(() => import("./pages/fundamentals/TypographyPage").then((m) => ({ default: m.TypographyPage })));
const CardGroupPage = lazy(() => import("./pages/layout/CardGroupPage").then((m) => ({ default: m.CardGroupPage })));
const CardPage = lazy(() => import("./pages/layout/CardPage").then((m) => ({ default: m.CardPage })));
const CarouselPage = lazy(() => import("./pages/layout/CarouselPage").then((m) => ({ default: m.CarouselPage })));
const ColumnPage = lazy(() => import("./pages/layout/ColumnPage").then((m) => ({ default: m.ColumnPage })));
const DialogPage = lazy(() => import("./pages/layout/DialogPage").then((m) => ({ default: m.DialogPage })));
const DividerPage = lazy(() => import("./pages/layout/DividerPage").then((m) => ({ default: m.DividerPage })));
const DrawerPage = lazy(() => import("./pages/layout/DrawerPage").then((m) => ({ default: m.DrawerPage })));
const DropZonePage = lazy(() => import("./pages/layout/DropZonePage").then((m) => ({ default: m.DropZonePage })));
const ExpanderPage = lazy(() => import("./pages/layout/ExpanderPage").then((m) => ({ default: m.ExpanderPage })));
const LayoutPage = lazy(() => import("./pages/layout/LayoutPage").then((m) => ({ default: m.LayoutPage })));
const PanelPage = lazy(() => import("./pages/layout/PanelPage").then((m) => ({ default: m.PanelPage })));
const RowPage = lazy(() => import("./pages/layout/RowPage").then((m) => ({ default: m.RowPage })));
const SplitterPage = lazy(() => import("./pages/layout/SplitterPage").then((m) => ({ default: m.SplitterPage })));
const StackPage = lazy(() => import("./pages/layout/StackPage").then((m) => ({ default: m.StackPage })));
const TileLayoutPage = lazy(() => import("./pages/layout/TileLayoutPage").then((m) => ({ default: m.TileLayoutPage })));
const AccordionPage = lazy(() => import("./pages/navigation/AccordionPage").then((m) => ({ default: m.AccordionPage })));
const BreadcrumbPage = lazy(() => import("./pages/navigation/BreadcrumbPage").then((m) => ({ default: m.BreadcrumbPage })));
const ContextMenuPage = lazy(() => import("./pages/navigation/ContextMenuPage").then((m) => ({ default: m.ContextMenuPage })));
const LinkPage = lazy(() => import("./pages/navigation/LinkPage").then((m) => ({ default: m.LinkPage })));
const MenuPage = lazy(() => import("./pages/navigation/MenuPage").then((m) => ({ default: m.MenuPage })));
const PanelMenuPage = lazy(() => import("./pages/navigation/PanelMenuPage").then((m) => ({ default: m.PanelMenuPage })));
const ProfileMenuPage = lazy(() => import("./pages/navigation/ProfileMenuPage").then((m) => ({ default: m.ProfileMenuPage })));
const StepsPage = lazy(() => import("./pages/navigation/StepsPage").then((m) => ({ default: m.StepsPage })));
const TabsPage = lazy(() => import("./pages/navigation/TabsPage").then((m) => ({ default: m.TabsPage })));
const TocPage = lazy(() => import("./pages/navigation/TocPage").then((m) => ({ default: m.TocPage })));
const CompareValidatorPage = lazy(() => import("./pages/validators/CompareValidatorPage").then((m) => ({ default: m.CompareValidatorPage })));
const CustomValidatorPage = lazy(() => import("./pages/validators/CustomValidatorPage").then((m) => ({ default: m.CustomValidatorPage })));
const DataAnnotationValidatorPage = lazy(() => import("./pages/validators/DataAnnotationValidatorPage").then((m) => ({ default: m.DataAnnotationValidatorPage })));
const EmailValidatorPage = lazy(() => import("./pages/validators/EmailValidatorPage").then((m) => ({ default: m.EmailValidatorPage })));
const LengthValidatorPage = lazy(() => import("./pages/validators/LengthValidatorPage").then((m) => ({ default: m.LengthValidatorPage })));
const NumericRangeValidatorPage = lazy(() => import("./pages/validators/NumericRangeValidatorPage").then((m) => ({ default: m.NumericRangeValidatorPage })));
const RegexValidatorPage = lazy(() => import("./pages/validators/RegexValidatorPage").then((m) => ({ default: m.RegexValidatorPage })));
const RequiredValidatorPage = lazy(() => import("./pages/validators/RequiredValidatorPage").then((m) => ({ default: m.RequiredValidatorPage })));
const ArcGaugePage = lazy(() => import("./pages/visualization/ArcGaugePage").then((m) => ({ default: m.ArcGaugePage })));
const BarcodePage = lazy(() => import("./pages/visualization/BarcodePage").then((m) => ({ default: m.BarcodePage })));
const ChartPage = lazy(() => import("./pages/visualization/ChartPage").then((m) => ({ default: m.ChartPage })));
const ChartAiInsightsPage = lazy(() => import("./pages/visualization/ChartAiInsightsPage").then((m) => ({ default: m.ChartAiInsightsPage })));
const ChartAnalyticsPage = lazy(() => import("./pages/visualization/ChartAnalyticsPage").then((m) => ({ default: m.ChartAnalyticsPage })));
const ChartContourPage = lazy(() => import("./pages/visualization/ChartContourPage").then((m) => ({ default: m.ChartContourPage })));
const ChartHeatmapSeriesPage = lazy(() => import("./pages/visualization/ChartHeatmapSeriesPage").then((m) => ({ default: m.ChartHeatmapSeriesPage })));
const ChartAxesPage = lazy(() => import("./pages/visualization/ChartAxesPage").then((m) => ({ default: m.ChartAxesPage })));
const ChartCompositionPage = lazy(() => import("./pages/visualization/ChartCompositionPage").then((m) => ({ default: m.ChartCompositionPage })));
const ChartFinancialPage = lazy(() => import("./pages/visualization/ChartFinancialPage").then((m) => ({ default: m.ChartFinancialPage })));
const ChartGalleryPage = lazy(() => import("./pages/visualization/ChartGalleryPage").then((m) => ({ default: m.ChartGalleryPage })));
const ChartLargeDataPage = lazy(() => import("./pages/visualization/ChartLargeDataPage").then((m) => ({ default: m.ChartLargeDataPage })));
const ChartLivePage = lazy(() => import("./pages/visualization/ChartLivePage").then((m) => ({ default: m.ChartLivePage })));
const ChartLoadOnDemandPage = lazy(() => import("./pages/visualization/ChartLoadOnDemandPage").then((m) => ({ default: m.ChartLoadOnDemandPage })));
const ChartStockPage = lazy(() => import("./pages/visualization/ChartStockPage").then((m) => ({ default: m.ChartStockPage })));
const ChartStylingPage = lazy(() => import("./pages/visualization/ChartStylingPage").then((m) => ({ default: m.ChartStylingPage })));
const ChartSynchronizedPage = lazy(() => import("./pages/visualization/ChartSynchronizedPage").then((m) => ({ default: m.ChartSynchronizedPage })));
const ChartZoomPanPage = lazy(() => import("./pages/visualization/ChartZoomPanPage").then((m) => ({ default: m.ChartZoomPanPage })));
const GaugeStylingPage = lazy(() => import("./pages/visualization/GaugeStylingPage").then((m) => ({ default: m.GaugeStylingPage })));
const HeatmapPage = lazy(() => import("./pages/visualization/HeatmapPage").then((m) => ({ default: m.HeatmapPage })));
const LinearGaugePage = lazy(() => import("./pages/visualization/LinearGaugePage").then((m) => ({ default: m.LinearGaugePage })));
const MapPage = lazy(() => import("./pages/visualization/MapPage").then((m) => ({ default: m.MapPage })));
const QRCodePage = lazy(() => import("./pages/visualization/QRCodePage").then((m) => ({ default: m.QRCodePage })));
const RadialGaugePage = lazy(() => import("./pages/visualization/RadialGaugePage").then((m) => ({ default: m.RadialGaugePage })));
const RangeNavigatorPage = lazy(() => import("./pages/visualization/RangeNavigatorPage").then((m) => ({ default: m.RangeNavigatorPage })));
const SankeyPage = lazy(() => import("./pages/visualization/SankeyPage").then((m) => ({ default: m.SankeyPage })));
const SparklinePage = lazy(() => import("./pages/visualization/SparklinePage").then((m) => ({ default: m.SparklinePage })));
const SpiderPage = lazy(() => import("./pages/visualization/SpiderPage").then((m) => ({ default: m.SpiderPage })));
const TreemapPage = lazy(() => import("./pages/visualization/TreemapPage").then((m) => ({ default: m.TreemapPage })));

export interface PreviewRouteContext {
  onAction: (msg: string) => void;
  onNavigate: (key: string) => void;
  themeStyle: string;
  onChangeThemeStyle: (styleId: string) => void;
  dark: boolean;
  onToggleTheme: () => void;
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
      : { ...item, href: withBasePath(item.key) },
  );
}

const RAW_PREVIEW_MENU: PanelMenuItemData[] = [
  { key: "overview", label: "Overview", icon: "home" },
  DOCS_MENU_GROUP,
  {
    key: "group-fundamentals",
    label: "Fundamentals",
    icon: "format_shapes",
    items: [
      { key: "fundamentals/typography", label: "Typography", icon: "title" },
      { key: "fundamentals/colors", label: "Colors", icon: "palette" },
      { key: "fundamentals/borders", label: "Borders", icon: "border_style" },
      { key: "fundamentals/breakpoints", label: "Breakpoints", icon: "devices_other" },
      { key: "fundamentals/display", label: "Display", icon: "visibility" },
      { key: "fundamentals/overflow", label: "Overflow", icon: "fit_screen" },
      { key: "fundamentals/sizing", label: "Sizing", icon: "open_in_full" },
      { key: "fundamentals/shadows", label: "Shadows", icon: "layers" },
      { key: "fundamentals/spacing", label: "Spacing", icon: "space_bar" },
      { key: "fundamentals/themes", label: "Themes", icon: "style" },
      { key: "fundamentals/skeleton", label: "Skeleton", icon: "view_agenda" },
      { key: "fundamentals/icons", label: "Icons", icon: "interests" },
      { key: "fundamentals/image", label: "Image", icon: "image" },
      { key: "fundamentals/avatar", label: "Avatar", icon: "account_circle" },
      { key: "fundamentals/gravatar", label: "Gravatar", icon: "face" },
      { key: "fundamentals/highlighter", label: "Highlighter", icon: "ink_highlighter" },
      { key: "fundamentals/shortcut", label: "Shortcut", icon: "keyboard" },
      { key: "fundamentals/appearance-toggle", label: "AppearanceToggle", icon: "contrast" },
      { key: "fundamentals/media-query", label: "MediaQuery", icon: "devices" },
    ],
  },
  {
    key: "group-layout",
    label: "Layout",
    icon: "grid_view",
    items: [
      { key: "layout/layout", label: "Layout & Sidebar", icon: "view_sidebar" },
      { key: "layout/row", label: "Row", icon: "table_rows" },
      { key: "layout/column", label: "Column", icon: "view_column" },
      { key: "layout/stack", label: "Stack", icon: "view_stream" },
      { key: "layout/card", label: "Card", icon: "crop_landscape" },
      { key: "layout/card-group", label: "CardGroup", icon: "view_module" },
      { key: "layout/panel", label: "Panel", icon: "web_asset" },
      { key: "layout/expander", label: "Expander", icon: "expand_more" },
      { key: "layout/tile-layout", label: "TileLayout", icon: "dashboard" },
      { key: "layout/splitter", label: "Splitter", icon: "vertical_split" },
      { key: "layout/carousel", label: "Carousel", icon: "view_carousel" },
      { key: "layout/dropzone", label: "DropZone", icon: "upload_file" },
      { key: "layout/divider", label: "Divider", icon: "horizontal_rule" },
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
      { key: "forms/button-group", label: "ButtonGroup", icon: "view_column" },
      { key: "forms/split-button", label: "SplitButton", icon: "arrow_drop_down_circle" },
      { key: "forms/toggle-button", label: "ToggleButton", icon: "toggle_on" },
      { key: "forms/toolbar", label: "Toolbar", icon: "build" },
      { key: "forms/fab", label: "Fab", icon: "add_circle" },
      { key: "forms/fab-menu", label: "FabMenu", icon: "expand_circle_up" },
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
      { key: "forms/check-box-list", label: "CheckBoxList", icon: "checklist_rtl" },
      { key: "forms/radio-button-list", label: "RadioButtonList", icon: "radio_button_checked" },
      { key: "forms/switch", label: "Switch", icon: "toggle_off" },
      { key: "forms/select-bar", label: "SelectBar", icon: "view_week" },
      { key: "forms/chips", label: "Chip", icon: "label" },
      { key: "forms/chip-list", label: "ChipList", icon: "style" },
      { key: "forms/slider", label: "Slider", icon: "sliders" },
      { key: "forms/rating", label: "Rating", icon: "star" },
      { key: "forms/color-picker", label: "ColorPicker", icon: "palette" },
      { key: "forms/security-code", label: "SecurityCode", icon: "key" },
      { key: "forms/date-picker", label: "DatePicker", icon: "calendar_today" },
      { key: "forms/date-range-picker", label: "DateRangePicker", icon: "date_range" },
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
      { key: "visualization/chart-gallery", label: "Chart: Gallery", icon: "grid_view" },
      { key: "visualization/chart-financial", label: "Chart: Financial", icon: "candlestick_chart" },
      { key: "visualization/chart-stock", label: "Chart: Stock", icon: "candlestick_chart" },
      { key: "visualization/chart-axes", label: "Chart: Axes", icon: "straighten" },
      { key: "visualization/chart-styling", label: "Chart: Styling", icon: "palette" },
      { key: "visualization/chart-analytics", label: "Chart: Analytics", icon: "trending_up" },
      { key: "visualization/chart-ai-insights", label: "Chart: AI Insights", icon: "auto_awesome" },
      { key: "visualization/chart-contour", label: "Chart: Contour", icon: "terrain" },
      { key: "visualization/chart-heatmap-series", label: "Chart: Heatmap Series", icon: "grid_on" },
      { key: "visualization/chart-composition", label: "Chart: Composition", icon: "pie_chart" },
      { key: "visualization/chart-synchronized", label: "Chart: Synchronized", icon: "sync" },
      { key: "visualization/chart-live", label: "Chart: Live", icon: "sensors" },
      { key: "visualization/chart-zoom-pan", label: "Chart: Zoom & Pan", icon: "zoom_in" },
      { key: "visualization/chart-large-data", label: "Chart: Large Data", icon: "speed" },
      { key: "visualization/chart-load-on-demand", label: "Chart: Load on Demand", icon: "cloud_download" },
      { key: "visualization/sparkline", label: "Sparkline", icon: "show_chart" },
      { key: "visualization/arc-gauge", label: "ArcGauge", icon: "speed" },
      { key: "visualization/radial-gauge", label: "RadialGauge", icon: "donut_large" },
      { key: "visualization/linear-gauge", label: "LinearGauge", icon: "linear_scale" },
      { key: "visualization/gauge-styling", label: "Styling Gauge", icon: "tune" },
      { key: "visualization/heatmap", label: "Heatmap", icon: "grid_on" },
      { key: "visualization/treemap", label: "Treemap", icon: "dashboard" },
      { key: "visualization/map", label: "Map", icon: "map" },
      { key: "visualization/range-navigator", label: "RangeNavigator", icon: "linear_scale" },
      { key: "visualization/sankey", label: "Sankey", icon: "schema" },
      { key: "visualization/spider", label: "Spider", icon: "radar" },
      { key: "visualization/barcode", label: "Barcode", icon: "barcode" },
      { key: "visualization/qrcode", label: "QRCode", icon: "qr_code_2" },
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
  "fundamentals/colors": {
    key: "fundamentals/colors",
    title: "Colors",
    render: ({ onAction }) => <ColorsPage onAction={onAction} />,
  },
  "fundamentals/borders": {
    key: "fundamentals/borders",
    title: "Borders",
    render: ({ onAction }) => <BordersPage onAction={onAction} />,
  },
  "fundamentals/breakpoints": {
    key: "fundamentals/breakpoints",
    title: "Breakpoints",
    render: ({ onAction }) => <BreakpointsPage onAction={onAction} />,
  },
  "fundamentals/display": {
    key: "fundamentals/display",
    title: "Display",
    render: ({ onAction }) => <DisplayPage onAction={onAction} />,
  },
  "fundamentals/overflow": {
    key: "fundamentals/overflow",
    title: "Overflow",
    render: ({ onAction }) => <OverflowPage onAction={onAction} />,
  },
  "fundamentals/sizing": {
    key: "fundamentals/sizing",
    title: "Sizing",
    render: ({ onAction }) => <SizingPage onAction={onAction} />,
  },
  "fundamentals/shadows": {
    key: "fundamentals/shadows",
    title: "Shadows",
    render: ({ onAction }) => <ShadowsPage onAction={onAction} />,
  },
  "fundamentals/spacing": {
    key: "fundamentals/spacing",
    title: "Spacing",
    render: ({ onAction }) => <SpacingPage onAction={onAction} />,
  },
  "fundamentals/themes": {
    key: "fundamentals/themes",
    title: "Themes",
    render: ({ onAction, themeStyle, onChangeThemeStyle, dark, onToggleTheme }) => (
      <ThemesPage
        onAction={onAction}
        themeStyle={themeStyle}
        onChangeThemeStyle={onChangeThemeStyle}
        dark={dark}
        onToggleTheme={onToggleTheme}
      />
    ),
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
    render: ({ onAction }) => <ImagePage onAction={onAction} />,
  },
  "fundamentals/avatar": {
    key: "fundamentals/avatar",
    title: "Avatar",
    render: ({ onAction }) => <AvatarPage onAction={onAction} />,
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
  "fundamentals/appearance-toggle": {
    key: "fundamentals/appearance-toggle",
    title: "AppearanceToggle",
    render: ({ onAction }) => <AppearanceTogglePage onAction={onAction} />,
  },
  "fundamentals/media-query": {
    key: "fundamentals/media-query",
    title: "MediaQuery",
    render: () => <MediaQueryPage />,
  },
  "layout/layout": {
    key: "layout/layout",
    title: "Layout & Sidebar",
    render: () => <LayoutPage />,
  },
  "layout/row": {
    key: "layout/row",
    title: "Row",
    render: () => <RowPage />,
  },
  "layout/column": {
    key: "layout/column",
    title: "Column",
    render: () => <ColumnPage />,
  },
  "layout/stack": {
    key: "layout/stack",
    title: "Stack",
    render: () => <StackPage />,
  },
  "layout/card": {
    key: "layout/card",
    title: "Card",
    render: () => <CardPage />,
  },
  "layout/card-group": {
    key: "layout/card-group",
    title: "CardGroup",
    render: () => <CardGroupPage />,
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
  "layout/divider": {
    key: "layout/divider",
    title: "Divider",
    render: () => <DividerPage />,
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
  "forms/button-group": {
    key: "forms/button-group",
    title: "ButtonGroup",
    render: ({ onAction, onNavigate }) => (
      <ButtonGroupPage onAction={onAction} onNavigate={onNavigate} />
    ),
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
  "forms/fab-menu": {
    key: "forms/fab-menu",
    title: "FabMenu",
    render: ({ onAction }) => <FabMenuPage onAction={onAction} />,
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
  "forms/check-box-list": {
    key: "forms/check-box-list",
    title: "CheckBoxList",
    render: () => <CheckBoxListPage />,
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
  "forms/chip-list": {
    key: "forms/chip-list",
    title: "ChipList",
    render: () => <ChipListPage />,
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
  "forms/date-range-picker": {
    key: "forms/date-range-picker",
    title: "DateRangePicker",
    render: () => <DateRangePickerPage />,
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
  "visualization/chart-financial": {
    key: "visualization/chart-financial",
    title: "Chart — Financial & Range",
    render: () => <ChartFinancialPage />,
  },
  "visualization/chart-axes": {
    key: "visualization/chart-axes",
    title: "Chart — Axes & Scale",
    render: () => <ChartAxesPage />,
  },
  "visualization/chart-analytics": {
    key: "visualization/chart-analytics",
    title: "Chart — Analytics Overlays",
    render: () => <ChartAnalyticsPage />,
  },
  "visualization/chart-ai-insights": {
    key: "visualization/chart-ai-insights",
    title: "Chart — AI Insights Pattern",
    render: () => <ChartAiInsightsPage />,
  },
  "visualization/chart-contour": {
    key: "visualization/chart-contour",
    title: "Chart — Contour / Elevation Bands",
    render: () => <ChartContourPage />,
  },
  "visualization/chart-heatmap-series": {
    key: "visualization/chart-heatmap-series",
    title: "Chart — Heatmap Series Drilldown",
    render: () => <ChartHeatmapSeriesPage />,
  },
  "visualization/chart-composition": {
    key: "visualization/chart-composition",
    title: "Chart — Composition & Funnel",
    render: () => <ChartCompositionPage />,
  },
  "visualization/chart-zoom-pan": {
    key: "visualization/chart-zoom-pan",
    title: "Chart — Zoom and Pan",
    render: () => <ChartZoomPanPage />,
  },
  "visualization/chart-large-data": {
    key: "visualization/chart-large-data",
    title: "Chart — Large Data",
    render: () => <ChartLargeDataPage />,
  },
  "visualization/chart-gallery": {
    key: "visualization/chart-gallery",
    title: "Chart — Gallery",
    render: () => <ChartGalleryPage />,
  },
  "visualization/chart-stock": {
    key: "visualization/chart-stock",
    title: "Chart — Stock Chart",
    render: () => <ChartStockPage />,
  },
  "visualization/chart-styling": {
    key: "visualization/chart-styling",
    title: "Chart — Styling, Dual Axes & Annotations",
    render: () => <ChartStylingPage />,
  },
  "visualization/chart-synchronized": {
    key: "visualization/chart-synchronized",
    title: "Chart — Synchronized Charts",
    render: () => <ChartSynchronizedPage />,
  },
  "visualization/chart-live": {
    key: "visualization/chart-live",
    title: "Chart — Live Streaming",
    render: () => <ChartLivePage />,
  },
  "visualization/chart-load-on-demand": {
    key: "visualization/chart-load-on-demand",
    title: "Chart — Load on Demand",
    render: () => <ChartLoadOnDemandPage />,
  },
  "visualization/gauge-styling": {
    key: "visualization/gauge-styling",
    title: "Gauges — Styling Showcase",
    render: () => <GaugeStylingPage />,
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
  "visualization/linear-gauge": {
    key: "visualization/linear-gauge",
    title: "LinearGauge",
    render: () => <LinearGaugePage />,
  },
  "visualization/heatmap": {
    key: "visualization/heatmap",
    title: "Heatmap",
    render: () => <HeatmapPage />,
  },
  "visualization/treemap": {
    key: "visualization/treemap",
    title: "Treemap",
    render: () => <TreemapPage />,
  },
  "visualization/map": {
    key: "visualization/map",
    title: "Map",
    render: () => <MapPage />,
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
  "visualization/barcode": {
    key: "visualization/barcode",
    title: "Barcode",
    render: () => <BarcodePage />,
  },
  "visualization/qrcode": {
    key: "visualization/qrcode",
    title: "QRCode",
    render: () => <QRCodePage />,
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
  ...Object.fromEntries(
    DOC_ENTRIES.map((entry) => [
      entry.key,
      {
        key: entry.key,
        title: entry.title,
        render: ({ onNavigate }: PreviewRouteContext) => (
          <DocPage entry={entry} onNavigate={onNavigate} />
        ),
      },
    ]),
  ),
};
