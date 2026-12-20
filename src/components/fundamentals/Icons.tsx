import type { HTMLAttributes, ReactNode, SVGProps } from "react";
import { Icon, type IconVariant, type IconWeight } from "./Icon.js";

export interface SvgIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

export interface LegacyIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  size?: number | string;
  color?: string;
  variant?: IconVariant;
  filled?: boolean;
  weight?: IconWeight;
}

export function SvgIcon({
  size = 16,
  children,
  ...rest
}: SvgIconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

function createMaterialAlias(symbol: string) {
  return function MaterialAliasIcon({ size = 16, ...rest }: LegacyIconProps) {
    return <Icon name={symbol} size={size} {...rest} />;
  };
}

// ---------------------------------------------------------------------------
// Navigation (@deprecated — prefer `<Icon name="..." />`)
// ---------------------------------------------------------------------------

/** @deprecated Use `<Icon name="keyboard_arrow_down" />` instead. */
export const ChevronDown = createMaterialAlias("keyboard_arrow_down");
/** @deprecated Use `<Icon name="keyboard_arrow_up" />` instead. */
export const ChevronUp = createMaterialAlias("keyboard_arrow_up");
/** @deprecated Use `<Icon name="chevron_left" />` instead. */
export const ChevronLeft = createMaterialAlias("chevron_left");
/** @deprecated Use `<Icon name="chevron_right" />` instead. */
export const ChevronRight = createMaterialAlias("chevron_right");
/** @deprecated Use `<Icon name="menu" />` instead. */
export const Menu = createMaterialAlias("menu");
/** @deprecated Use `<Icon name="close" />` instead. */
export const Close = createMaterialAlias("close");
/** @deprecated Use `<Icon name="dock_to_right" />` instead. */
export const PanelLeft = createMaterialAlias("dock_to_right");
/** @deprecated Use `<Icon name="open_in_new" />` instead. */
export const ExternalLink = createMaterialAlias("open_in_new");
/** @deprecated Use `<Icon name="arrow_forward" />` instead. */
export const ArrowRight = createMaterialAlias("arrow_forward");
/** @deprecated Use `<Icon name="swap_vert" />` instead. */
export const ArrowUpDown = createMaterialAlias("swap_vert");

// ---------------------------------------------------------------------------
// Domain (@deprecated — prefer `<Icon name="..." />`)
// ---------------------------------------------------------------------------

/** @deprecated Use `<Icon name="monitoring" />` instead. */
export const Activity = createMaterialAlias("monitoring");
/** @deprecated Use `<Icon name="hub" />` instead. */
export const Network = createMaterialAlias("hub");
/** @deprecated Use `<Icon name="dns" />` instead. */
export const Server = createMaterialAlias("dns");
/** @deprecated Use `<Icon name="language" />` instead. */
export const Globe = createMaterialAlias("language");
/** @deprecated Use `<Icon name="alt_route" />` instead. */
export const Route = createMaterialAlias("alt_route");
/** @deprecated Use `<Icon name="group" />` instead. */
export const Users = createMaterialAlias("group");
/** @deprecated Use `<Icon name="description" />` instead. */
export const FileText = createMaterialAlias("description");
/** @deprecated Use `<Icon name="settings" />` instead. */
export const Settings = createMaterialAlias("settings");
/** @deprecated Use `<Icon name="shield" />` instead. */
export const Shield = createMaterialAlias("shield");
/** @deprecated Use `<Icon name="lock" />` instead. */
export const Lock = createMaterialAlias("lock");

// ---------------------------------------------------------------------------
// Actions (@deprecated — prefer `<Icon name="..." />`)
// ---------------------------------------------------------------------------

/** @deprecated Use `<Icon name="add" />` instead. */
export const Plus = createMaterialAlias("add");
/** @deprecated Use `<Icon name="delete" />` instead. */
export const Trash = createMaterialAlias("delete");
/** @deprecated Use `<Icon name="edit" />` instead. */
export const Pencil = createMaterialAlias("edit");
/** @deprecated Use `<Icon name="refresh" />` instead. */
export const Refresh = createMaterialAlias("refresh");
/** @deprecated Use `<Icon name="content_copy" />` instead. */
export const Copy = createMaterialAlias("content_copy");
/** @deprecated Use `<Icon name="check" />` instead. */
export const Check = createMaterialAlias("check");
/** @deprecated Use `<Icon name="download" />` instead. */
export const Download = createMaterialAlias("download");
/** @deprecated Use `<Icon name="upload" />` instead. */
export const Upload = createMaterialAlias("upload");
/** @deprecated Use `<Icon name="search" />` instead. */
export const Search = createMaterialAlias("search");
/** @deprecated Use `<Icon name="filter_list" />` instead. */
export const Filter = createMaterialAlias("filter_list");
/** @deprecated Use `<Icon name="more_vert" />` instead. */
export const MoreVertical = createMaterialAlias("more_vert");
/** @deprecated Use `<Icon name="more_horiz" />` instead. */
export const MoreHorizontal = createMaterialAlias("more_horiz");
/** @deprecated Use `<Icon name="play_arrow" />` instead. */
export const Play = createMaterialAlias("play_arrow");
/** @deprecated Use `<Icon name="pause" />` instead. */
export const Pause = createMaterialAlias("pause");
/** @deprecated Use `<Icon name="power_settings_new" />` instead. */
export const Power = createMaterialAlias("power_settings_new");

// ---------------------------------------------------------------------------
// Status & Feedback (@deprecated — prefer `<Icon name="..." />`)
// ---------------------------------------------------------------------------

/** @deprecated Use `<Icon name="check_circle" />` instead. */
export const CheckCircle = createMaterialAlias("check_circle");
/** @deprecated Use `<Icon name="warning" />` instead. */
export const AlertTriangle = createMaterialAlias("warning");
/** @deprecated Use `<Icon name="cancel" />` instead. */
export const XCircle = createMaterialAlias("cancel");
/** @deprecated Use `<Icon name="info" />` instead. */
export const Info = createMaterialAlias("info");
/** @deprecated Use `<Icon name="progress_activity" />` instead. */
export const Loader = createMaterialAlias("progress_activity");
/** @deprecated Use `<Icon name="visibility" />` instead. */
export const Eye = createMaterialAlias("visibility");
/** @deprecated Use `<Icon name="visibility_off" />` instead. */
export const EyeOff = createMaterialAlias("visibility_off");
/** @deprecated Use `<Icon name="light_mode" />` instead. */
export const Sun = createMaterialAlias("light_mode");
/** @deprecated Use `<Icon name="dark_mode" />` instead. */
export const Moon = createMaterialAlias("dark_mode");

// ---------------------------------------------------------------------------
// Infrastructure & Mesh (@deprecated — prefer `<Icon name="..." />`)
// ---------------------------------------------------------------------------

/** @deprecated Use `<Icon name="memory" />` instead. */
export const Cpu = createMaterialAlias("memory");
/** @deprecated Use `<Icon name="hard_drive" />` instead. */
export const HardDrive = createMaterialAlias("hard_drive");
/** @deprecated Use `<Icon name="database" />` instead. */
export const Database = createMaterialAlias("database");
/** @deprecated Use `<Icon name="wifi" />` instead. */
export const Wifi = createMaterialAlias("wifi");
/** @deprecated Use `<Icon name="wifi_off" />` instead. */
export const WifiOff = createMaterialAlias("wifi_off");
/** @deprecated Use `<Icon name="link" />` instead. */
export const Link = createMaterialAlias("link");
/** @deprecated Use `<Icon name="link_off" />` instead. */
export const Unlink = createMaterialAlias("link_off");
/** @deprecated Use `<Icon name="radar" />` instead. */
export const Radar = createMaterialAlias("radar");

// ---------------------------------------------------------------------------
// Security, Auth & DNS/ACME (@deprecated — prefer `<Icon name="..." />`)
// ---------------------------------------------------------------------------

/** @deprecated Use `<Icon name="key" />` instead. */
export const Key = createMaterialAlias("key");
/** @deprecated Use `<Icon name="workspace_premium" />` instead. */
export const Certificate = createMaterialAlias("workspace_premium");
/** @deprecated Use `<Icon name="logout" />` instead. */
export const LogOut = createMaterialAlias("logout");
/** @deprecated Use `<Icon name="terminal" />` instead. */
export const Terminal = createMaterialAlias("terminal");
/** @deprecated Use `<Icon name="code" />` instead. */
export const Code = createMaterialAlias("code");

// ---------------------------------------------------------------------------
// Operations & Observability (@deprecated — prefer `<Icon name="..." />`)
// ---------------------------------------------------------------------------

/** @deprecated Use `<Icon name="schedule" />` instead. */
export const Clock = createMaterialAlias("schedule");
/** @deprecated Use `<Icon name="notifications" />` instead. */
export const Bell = createMaterialAlias("notifications");
/** @deprecated Use `<Icon name="sell" />` instead. */
export const Tag = createMaterialAlias("sell");
/** @deprecated Use `<Icon name="folder" />` instead. */
export const Folder = createMaterialAlias("folder");
/** @deprecated Use `<Icon name="inventory" />` instead. */
export const CopyCheck = createMaterialAlias("inventory");
/** @deprecated Use `<Icon name="tune" />` instead. */
export const Sliders = createMaterialAlias("tune");
/** @deprecated Use `<Icon name="block" />` instead. */
export const Ban = createMaterialAlias("block");
/** @deprecated Use `<Icon name="bolt" />` instead. */
export const Zap = createMaterialAlias("bolt");
