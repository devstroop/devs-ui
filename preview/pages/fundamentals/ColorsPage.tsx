import { Breadcrumb, Column, Row, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

interface NeutralSwatch {
  token: string;
  bgClass: string;
  fgClass: string;
}

interface ToneSpec {
  severity: "base" | "primary" | "secondary" | "info" | "success" | "warning" | "danger";
  label: string;
}

const NEUTRAL_SWATCHES: NeutralSwatch[] = [
  { token: "surface-page", bgClass: "dx-bg-surface-page", fgClass: "dx-color-ink-primary" },
  { token: "surface-card", bgClass: "dx-bg-surface-card", fgClass: "dx-color-ink-primary" },
  { token: "surface-subtle", bgClass: "dx-bg-surface-subtle", fgClass: "dx-color-ink-primary" },
  { token: "surface-band", bgClass: "dx-bg-surface-band", fgClass: "dx-color-ink-primary" },
  { token: "surface-hover", bgClass: "dx-bg-surface-hover", fgClass: "dx-color-ink-primary" },
  { token: "surface-active", bgClass: "dx-bg-surface-active", fgClass: "dx-color-ink-primary" },
  { token: "border-hairline", bgClass: "dx-bg-border-hairline", fgClass: "dx-color-ink-primary" },
  { token: "border-strong", bgClass: "dx-bg-border-strong", fgClass: "dx-color-ink-primary" },
  { token: "ink-muted", bgClass: "dx-bg-ink-muted", fgClass: "dx-color-on-primary" },
  { token: "ink-secondary", bgClass: "dx-bg-ink-secondary", fgClass: "dx-color-on-primary" },
  { token: "ink-heading", bgClass: "dx-bg-ink-heading", fgClass: "dx-color-on-primary" },
  { token: "ink-primary", bgClass: "dx-bg-ink-primary", fgClass: "dx-color-surface-page" },
];

const CORE_TONES: ToneSpec[] = [
  { severity: "base", label: "base" },
  { severity: "primary", label: "primary" },
  { severity: "secondary", label: "secondary" },
];

const STATUS_TONES: ToneSpec[] = [
  { severity: "info", label: "info" },
  { severity: "success", label: "success" },
  { severity: "warning", label: "warning" },
  { severity: "danger", label: "danger" },
];

const SHADES = ["lighter", "light", "dark", "darker"] as const;

const SERIES_TOKENS = Array.from({ length: 12 }, (_, idx) => `series-${idx + 1}`);

interface UtilityColor {
  name: string;
  fgClass: string;
}

const UTILITY_COLORS: UtilityColor[] = [
  { name: "surface-page", fgClass: "dx-color-ink-primary" },
  { name: "surface-subtle", fgClass: "dx-color-ink-primary" },
  { name: "surface-band", fgClass: "dx-color-ink-primary" },
  { name: "surface-hover", fgClass: "dx-color-ink-primary" },
  { name: "surface-active", fgClass: "dx-color-ink-primary" },
  { name: "border-hairline", fgClass: "dx-color-ink-primary" },
  { name: "border-strong", fgClass: "dx-color-ink-primary" },
  { name: "ink-muted", fgClass: "dx-color-on-primary" },
  { name: "ink-secondary", fgClass: "dx-color-on-primary" },
  { name: "ink-heading", fgClass: "dx-color-on-primary" },
  { name: "ink-primary", fgClass: "dx-color-surface-page" },
  { name: "base", fgClass: "dx-color-on-base" },
  { name: "base-lighter", fgClass: "dx-color-on-base-lighter" },
  { name: "base-dark", fgClass: "dx-color-on-base-dark" },
  { name: "primary", fgClass: "dx-color-on-primary" },
  { name: "primary-lighter", fgClass: "dx-color-on-primary-lighter" },
  { name: "primary-light", fgClass: "dx-color-on-primary-light" },
  { name: "primary-dark", fgClass: "dx-color-on-primary-dark" },
  { name: "primary-darker", fgClass: "dx-color-on-primary-darker" },
  { name: "secondary", fgClass: "dx-color-on-secondary" },
  { name: "secondary-lighter", fgClass: "dx-color-on-secondary-lighter" },
  { name: "secondary-dark", fgClass: "dx-color-on-secondary-dark" },
  { name: "info", fgClass: "dx-color-on-info" },
  { name: "info-lighter", fgClass: "dx-color-on-info-lighter" },
  { name: "info-dark", fgClass: "dx-color-on-info-dark" },
  { name: "success", fgClass: "dx-color-on-success" },
  { name: "success-lighter", fgClass: "dx-color-on-success-lighter" },
  { name: "success-dark", fgClass: "dx-color-on-success-dark" },
  { name: "warning", fgClass: "dx-color-on-warning" },
  { name: "warning-lighter", fgClass: "dx-color-on-warning-lighter" },
  { name: "warning-dark", fgClass: "dx-color-on-warning-dark" },
  { name: "danger", fgClass: "dx-color-on-danger" },
  { name: "danger-lighter", fgClass: "dx-color-on-danger-lighter" },
  { name: "danger-dark", fgClass: "dx-color-on-danger-dark" },
  ...SERIES_TOKENS.map((name) => ({ name, fgClass: "dx-color-on-primary" })),
];

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

function ToneCard({
  tone,
  onCopy,
}: {
  tone: ToneSpec;
  onCopy: (value: string) => void;
}) {
  return (
    <Stack gap={12}>
      <div className="dx-preview-swatch-group">
        <button
          type="button"
          className={`dx-preview-swatch dx-bg-${tone.severity} dx-color-on-${tone.severity}`}
          onClick={() => onCopy(`var(--dx-${tone.severity})`)}
          title={`Copy var(--dx-${tone.severity})`}
        >
          <span>--dx-{tone.label}</span>
        </button>
      </div>
      <div className="dx-preview-swatch-group">
        {SHADES.map((shade) => (
          <button
            key={shade}
            type="button"
            className={`dx-preview-swatch dx-preview-swatch--compact dx-bg-${tone.severity}-${shade} dx-color-on-${tone.severity}-${shade}`}
            onClick={() => onCopy(`var(--dx-${tone.severity}-${shade})`)}
            title={`Copy var(--dx-${tone.severity}-${shade})`}
          >
            <span>
              --dx-{tone.label}-{shade}
            </span>
          </button>
        ))}
      </div>
    </Stack>
  );
}

export function ColorsPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Colors", icon: "palette" },
              ]}
            />
            <Text as="h1" variant="h2">
              Colors
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Root theme tokens, semantic palette shades with paired <code>on-*</code> foregrounds,
              and data-visualization series colors. Switch the theme or color mode in the header to
              preview live values. Click any swatch to copy its CSS variable or utility class.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="theme-colors"
              title="Theme Colors"
              description="Neutral surface, border, and ink tokens alongside semantic palettes and shades rendered with .dx-bg-* and .dx-color-on-* utilities."
            >
              <Row gap={16}>
                <Column span={12} spanMD={3}>
                  <div className="dx-preview-swatch-group">
                    {NEUTRAL_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.token}
                        type="button"
                        className={`dx-preview-swatch dx-preview-swatch--compact ${swatch.bgClass} ${swatch.fgClass}`}
                        onClick={() => handleCopy(`var(--dx-${swatch.token})`)}
                        title={`Copy var(--dx-${swatch.token})`}
                      >
                        <span>--dx-{swatch.token}</span>
                      </button>
                    ))}
                  </div>
                </Column>
                <Column span={12} spanMD={9}>
                  <Stack gap={16}>
                    <Row gap={16}>
                      {CORE_TONES.map((tone) => (
                        <Column key={tone.severity} span={12} spanSM={4}>
                          <ToneCard tone={tone} onCopy={handleCopy} />
                        </Column>
                      ))}
                    </Row>
                    <Row gap={16}>
                      {STATUS_TONES.map((tone) => (
                        <Column key={tone.severity} span={6} spanSM={3}>
                          <ToneCard tone={tone} onCopy={handleCopy} />
                        </Column>
                      ))}
                    </Row>
                  </Stack>
                </Column>
              </Row>
            </DemoSection>

            <DemoSection
              id="series-colors"
              title="Series Colors"
              description="Twelve ordered chart and data-visualization palette tokens (--dx-series-1 through --dx-series-12)."
            >
              <div className="dx-preview-series-strip">
                {SERIES_TOKENS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="dx-preview-series-item"
                    onClick={() => handleCopy(`var(--dx-${name})`)}
                    title={`Copy var(--dx-${name})`}
                  >
                    <span
                      className={`dx-preview-series-chip dx-bg-${name}`}
                      aria-hidden="true"
                    />
                    <span className="dx-preview-series-label">--dx-{name}</span>
                  </button>
                ))}
              </div>
            </DemoSection>

            <DemoSection
              id="token-usage"
              title="Utility Classes: Background, Text & Border"
              description="Click any row to copy its .dx-bg-*, .dx-color-*, or .dx-border-color-* utility class."
            >
              <Row gap={16}>
                <Column span={12} spanMD={3}>
                  <Stack gap={8}>
                    <Text variant="h6" as="h3">
                      Background
                    </Text>
                    <div className="dx-preview-color-list">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`bg-${item.name}`}
                          type="button"
                          className={`dx-preview-color-row dx-bg-${item.name} ${item.fgClass}`}
                          onClick={() => handleCopy(`.dx-bg-${item.name}`)}
                        >
                          .dx-bg-{item.name}
                        </button>
                      ))}
                    </div>
                  </Stack>
                </Column>

                <Column span={12} spanMD={3}>
                  <Stack gap={8}>
                    <Text variant="h6" as="h3">
                      Color on surface
                    </Text>
                    <div className="dx-preview-color-list dx-preview-color-list--light">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`light-${item.name}`}
                          type="button"
                          className={`dx-preview-color-row dx-preview-color-row--plain dx-color-${item.name}`}
                          onClick={() => handleCopy(`.dx-color-${item.name}`)}
                        >
                          .dx-color-{item.name}
                        </button>
                      ))}
                    </div>
                  </Stack>
                </Column>

                <Column span={12} spanMD={3}>
                  <Stack gap={8}>
                    <Text variant="h6" as="h3">
                      Color on dark
                    </Text>
                    <div className="dx-preview-color-list dx-preview-color-list--dark">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`dark-${item.name}`}
                          type="button"
                          className={`dx-preview-color-row dx-preview-color-row--plain dx-color-${item.name}`}
                          onClick={() => handleCopy(`.dx-color-${item.name}`)}
                        >
                          .dx-color-{item.name}
                        </button>
                      ))}
                    </div>
                  </Stack>
                </Column>

                <Column span={12} spanMD={3}>
                  <Stack gap={8}>
                    <Text variant="h6" as="h3">
                      Border color
                    </Text>
                    <div className="dx-preview-border-list">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`border-${item.name}`}
                          type="button"
                          className={`dx-preview-border-row dx-border-color-${item.name}`}
                          onClick={() => handleCopy(`.dx-border-color-${item.name}`)}
                        >
                          .dx-border-color-{item.name}
                        </button>
                      ))}
                    </div>
                  </Stack>
                </Column>
              </Row>
            </DemoSection>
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
            { id: "theme-colors", label: "Theme Colors" },
            { id: "series-colors", label: "Series Colors" },
            { id: "token-usage", label: "Utility Classes" },
          ]}
        />
      </aside>
    </div>
  );
}
