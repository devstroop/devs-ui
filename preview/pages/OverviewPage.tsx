import { Badge, Button, Card, Icon, Row, Stack, Text, Toc, type PanelMenuItemData } from "../../src";

export interface OverviewPageProps {
  menuItems: PanelMenuItemData[];
  onNavigate: (key: string) => void;
}

const FEATURED_KEYS = [
  "data/data-grid",
  "visualization/chart",
  "fundamentals/icons",
  "forms/drop-down",
  "layout/dialog",
  "forms/template-form",
  "data/tree",
  "data/scheduler",
];

function collectLeafItems(items: PanelMenuItemData[] = []): PanelMenuItemData[] {
  return items.flatMap((item) =>
    item.items && item.items.length > 0 ? collectLeafItems(item.items) : [item],
  );
}

export function OverviewPage({ menuItems, onNavigate }: OverviewPageProps) {
  const categories = menuItems.filter((item) => item.items && item.items.length > 0);
  const allComponents = categories.flatMap((group) => collectLeafItems(group.items));
  const componentMap = new Map(allComponents.map((item) => [item.key, item]));
  const featured = FEATURED_KEYS.map((key) => componentMap.get(key)).filter(
    (item): item is PanelMenuItemData => Boolean(item),
  );

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={24}>
          <Stack gap={6}>
            <Text as="h1" variant="h2">
              Overview
            </Text>
            <Text variant="body1" muted>
              Unified React component library for Devstroop applications —
              built on semantic CSS tokens, self-hosted Material Symbols, and accessible primitives.
            </Text>
          </Stack>

          <Row minColumnWidth={180} gap={12}>
            <Card variant="outlined">
              <Stack gap={4}>
                <Text variant="overline" muted>
                  Catalog Pages
                </Text>
                <Text variant="h2">{allComponents.length}</Text>
                <Text variant="caption" muted>
                  Interactive component demos
                </Text>
              </Stack>
            </Card>
            <Card variant="outlined">
              <Stack gap={4}>
                <Text variant="overline" muted>
                  Categories
                </Text>
                <Text variant="h2">{categories.length}</Text>
                <Text variant="caption" muted>
                  Fundamentals through AI
                </Text>
              </Stack>
            </Card>
            <Card variant="outlined">
              <Stack gap={4}>
                <Text variant="overline" muted>
                  Design Tokens
                </Text>
                <Text variant="h2">245</Text>
                <Text variant="caption" muted>
                  Light &amp; dark semantic variables
                </Text>
              </Stack>
            </Card>
            <Card variant="outlined">
              <Stack gap={4}>
                <Text variant="overline" muted>
                  Icon Font
                </Text>
                <Text variant="h2">Material</Text>
                <Text variant="caption" muted>
                  Self-hosted Symbols Outlined
                </Text>
              </Stack>
            </Card>
          </Row>

          <Stack gap={12} id="popular">
            <Text as="h2" variant="h4">
              Popular Components
            </Text>
            <Row minColumnWidth={200} gap={12}>
              {featured.map((item) => (
                <Button
                  key={item.key}
                  variant="outlined"
                  fullWidth
                  className="dx-preview-overview-card"
                  onClick={() => onNavigate(item.key)}
                >
                  <span className="dx-preview-overview-card__icon">
                    <Icon name={typeof item.icon === "string" ? item.icon : "widgets"} size={20} />
                  </span>
                  <Text as="span" className="dx-preview-overview-card__label">
                    {item.label}
                  </Text>
                  <Icon
                    name="arrow_forward"
                    size={16}
                    className="dx-preview-overview-card__arrow"
                  />
                </Button>
              ))}
            </Row>
          </Stack>

          <Stack gap={12} id="categories">
            <Text as="h2" variant="h4">
              Browse by Category
            </Text>
            <Row minColumnWidth={280} gap={16}>
              {categories.map((group) => {
                const items = collectLeafItems(group.items);
                return (
                  <Card key={group.key} variant="outlined">
                    <Stack gap={12}>
                      <Stack orientation="horizontal" align="center" justify="space-between" gap={8}>
                        <Text as="h3" variant="subtitle1">
                          {group.label}
                        </Text>
                        <Badge severity="info" shade="lighter" pill>{items.length}</Badge>
                      </Stack>
                      <Stack orientation="horizontal" wrap gap={6} className="dx-preview-overview-chips">
                        {items.map((item) => (
                          <Button
                            key={item.key}
                            variant="outlined"
                            size="sm"
                            icon={typeof item.icon === "string" ? item.icon : undefined}
                            className="dx-preview-overview-chip"
                            onClick={() => onNavigate(item.key)}
                          >
                            {item.label}
                          </Button>
                        ))}
                      </Stack>
                    </Stack>
                  </Card>
                );
              })}
            </Row>
          </Stack>

          <Stack gap={12} id="highlights">
            <Text as="h2" variant="h4">
              Design System Highlights
            </Text>
            <Row minColumnWidth={240} gap={16}>
              <Card variant="outlined">
                <Stack gap={8}>
                  <Icon name="palette" size={22} variant="brand" />
                  <Text variant="subtitle1">Token-First Theming</Text>
                  <Text variant="body2" muted>
                    Every surface, ink, border, spacing, and focus ring flows from audited{" "}
                    <code className="dx-mono">--dx-*</code> CSS variables with first-class light and
                    dark modes.
                  </Text>
                </Stack>
              </Card>
              <Card variant="outlined">
                <Stack gap={8}>
                  <Icon name="deployed_code" size={22} variant="brand" />
                  <Text variant="subtitle1">Self-Contained Bundles</Text>
                  <Text variant="body2" muted>
                    Material Symbols Outlined and component styles compile directly into
                    self-contained app bundles with zero CDN dependencies.
                  </Text>
                </Stack>
              </Card>
              <Card variant="outlined">
                <Stack gap={8}>
                  <Icon name="accessibility_new" size={22} variant="brand" />
                  <Text variant="subtitle1">Accessible Primitives</Text>
                  <Text variant="body2" muted>
                    Consistent ARIA roles, keyboard navigation, scroll-spy ToC, and{" "}
                    <code className="dx-mono">:focus-within</code> rings across forms, menus, dialogs,
                    and grids.
                  </Text>
                </Stack>
              </Card>
            </Row>
          </Stack>
        </Stack>
      </div>
      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "popular", label: "Popular Components" },
            { id: "categories", label: "Browse by Category" },
            { id: "highlights", label: "Design System Highlights" },
          ]}
        />
      </aside>
    </div>
  );
}
