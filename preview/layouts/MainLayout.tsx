import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Body,
  Button,
  DropDown,
  Footer,
  Header,
  Icon,
  Layout,
  PanelMenu,
  Sidebar,
  Stack,
  Text,
  TextBox,
  ToggleButton,
  type PanelMenuItemData,
} from "../../src";
import { NavLink as Link } from "../../src";
import { BASE_URL } from "../basePath";
import { PREVIEW_THEMES } from "../themes";
import { APP_VERSION } from "../versions";

export interface MainLayoutProps {
  menuItems: PanelMenuItemData[];
  defaultExpandedKeys?: string[];
  activeId: string;
  onSelect: (id: string) => void;
  lastAction: string;
  dark: boolean;
  onToggleTheme: () => void;
  themeStyle: string;
  onChangeThemeStyle: (styleId: string) => void;
  children: ReactNode;
}

function findMenuPath(
  items: PanelMenuItemData[],
  targetKey: string,
): PanelMenuItemData[] {
  for (const item of items) {
    if (item.key === targetKey) return [item];
    if (item.items && item.items.length > 0) {
      const childPath = findMenuPath(item.items, targetKey);
      if (childPath.length > 0) return [item, ...childPath];
    }
  }
  return [];
}

function filterMenuItems(
  items: PanelMenuItemData[],
  query: string,
): PanelMenuItemData[] {
  const result: PanelMenuItemData[] = [];
  for (const item of items) {
    const labelMatch =
      item.label.toLowerCase().includes(query) ||
      item.key.toLowerCase().includes(query);
    if (item.items && item.items.length > 0) {
      if (labelMatch) {
        result.push(item);
      } else {
        const matchedChildren = filterMenuItems(item.items, query);
        if (matchedChildren.length > 0) {
          result.push({ ...item, items: matchedChildren });
        }
      }
    } else if (labelMatch) {
      result.push(item);
    }
  }
  return result;
}

function collectParentKeys(items: PanelMenuItemData[]): string[] {
  const keys: string[] = [];
  for (const item of items) {
    if (item.items && item.items.length > 0) {
      keys.push(item.key, ...collectParentKeys(item.items));
    }
  }
  return keys;
}

export function MainLayout({
  menuItems,
  defaultExpandedKeys = [],
  activeId,
  onSelect,
  lastAction: _lastAction,
  dark,
  onToggleTheme,
  themeStyle,
  onChangeThemeStyle,
  children,
}: MainLayoutProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const bodyRef = useRef<HTMLElement | null>(null);

  const themeOptions = useMemo(
    () => PREVIEW_THEMES.map((theme) => ({ value: theme.id, label: `Theme: ${theme.label}` })),
    [],
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredMenuItems = useMemo(
    () => (trimmedQuery ? filterMenuItems(menuItems, trimmedQuery) : menuItems),
    [menuItems, trimmedQuery],
  );
  const searchExpandedKeys = useMemo(
    () => (trimmedQuery ? collectParentKeys(filteredMenuItems) : undefined),
    [filteredMenuItems, trimmedQuery],
  );

  const activeAncestorKeys = useMemo(
    () => findMenuPath(menuItems, activeId).slice(0, -1).map((item) => item.key),
    [menuItems, activeId],
  );
  // Compute the initial expanded keys directly from findMenuPath so that
  // initialization does not depend on the useMemo above being declared first.
  const [expandedKeys, setExpandedKeys] = useState<string[]>(() => {
    const initialAncestors = findMenuPath(menuItems, activeId)
      .slice(0, -1)
      .map((item) => item.key);
    return Array.from(new Set([...defaultExpandedKeys, ...initialAncestors]));
  });

  useEffect(() => {
    if (activeAncestorKeys.length === 0) return;
    setExpandedKeys((prev) => {
      const missing = activeAncestorKeys.filter((k) => !prev.includes(k));
      return missing.length > 0 ? [...prev, ...missing] : prev;
    });
  }, [activeAncestorKeys]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [activeId]);

  return (
    <Layout>
      <Header>
        <Stack orientation="horizontal" align="center" gap={12} className="ui-preview-header-left">
          <Button
            type="button"
            size="sm"
            onClick={() => setSidebarExpanded((prev) => !prev)}
            aria-expanded={sidebarExpanded}
            aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
            title={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
          >
            <Icon name="menu" size={16} />
          </Button>
          <a
            href={BASE_URL}
            aria-label="Devs UI"
            className="ui-brand ui-preview-brand"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onSelect("overview");
            }}
          >
            <img
              src={`${BASE_URL}logo.svg`}
              alt=""
              className="ui-brand-logo"
              width={24}
              height={24}
            />
            <span className="ui-brand-name">Devs UI</span>
            <span className="ui-brand-subtitle">Component Library</span>
          </a>
        </Stack>
        <Stack orientation="horizontal" align="center" gap={8} className="ui-preview-header-controls">
          {/* <span className="ui-preview-header-action">
            <Badge severity="info" shade="lighter" pill>Action: {lastAction}</Badge>
          </span> */}
          <DropDown
            className="ui-preview-theme-picker"
            options={themeOptions}
            value={themeStyle}
            onChange={(next) => {
              if (next) onChangeThemeStyle(next);
            }}
            title="Theme stylesheet"
          />
          <ToggleButton
            pressed={dark}
            onPressedChange={onToggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            <Icon name={dark ? "light_mode" : "dark_mode"} size={16} />
          </ToggleButton>
          <Button
            href="https://github.com/devstroop/devs-ui"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View repository on GitHub"
            title="GitHub"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
          </Button>
        </Stack>
      </Header>

      <Sidebar
        expanded={sidebarExpanded}
        onExpandedChange={setSidebarExpanded}
        width={264}
        header={
          <TextBox
            size="sm"
            role="searchbox"
            leadingIcon="search"
            clearable
            clearLabel="Clear search"
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Find component..."
            aria-label="Find component"
          />
        }
      >
        {filteredMenuItems.length > 0 ? (
          <PanelMenu
            items={filteredMenuItems}
            activeKey={activeId}
            expandedKeys={searchExpandedKeys ?? expandedKeys}
            onExpandedKeysChange={searchExpandedKeys ? undefined : setExpandedKeys}
            onSelectItem={(item) => {
              onSelect(item.key);
              if (window.matchMedia("(max-width: 768px)").matches) {
                setSidebarExpanded(false);
              }
            }}
          />
        ) : (
          <Text variant="body2" muted as="p" className="ui-preview-sidebar-empty">
            No matching components
          </Text>
        )}
      </Sidebar>

      <Body
        ref={bodyRef}
        footer={
          <Footer>
            <span>@devstroop/devs-ui · v{APP_VERSION}</span>
            <span>
              Powered by{" "}
              <Link href="https://devstroop.com" target="_blank" rel="noopener noreferrer">
                Devstroop
              </Link>
            </span>
          </Footer>
        }
      >
        <div className="ui-preview-page-wrap">{children}</div>
      </Body>
    </Layout>
  );
}
