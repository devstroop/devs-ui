import { Breadcrumb, Column, Row, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

interface TokenSwatch {
  token: string;
  bg: string;
  fg: string;
}

interface ToneSpec {
  severity: "base" | "primary" | "secondary" | "info" | "success" | "warning" | "danger";
  label: string;
  token: string;
}

const NEUTRAL_SWATCHES: TokenSwatch[] = [
  { token: "--dx-surface-page", bg: "var(--dx-surface-page)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-surface-card", bg: "var(--dx-surface-card)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-surface-subtle", bg: "var(--dx-surface-subtle)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-surface-band", bg: "var(--dx-surface-band)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-surface-hover", bg: "var(--dx-surface-hover)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-surface-active", bg: "var(--dx-surface-active)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-border-hairline", bg: "var(--dx-border-hairline)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-border-strong", bg: "var(--dx-border-strong)", fg: "var(--dx-ink-primary)" },
  { token: "--dx-ink-muted", bg: "var(--dx-ink-muted)", fg: "var(--dx-on-brand)" },
  { token: "--dx-ink-secondary", bg: "var(--dx-ink-secondary)", fg: "var(--dx-on-brand)" },
  { token: "--dx-ink-heading", bg: "var(--dx-ink-heading)", fg: "var(--dx-on-brand)" },
  { token: "--dx-ink-primary", bg: "var(--dx-ink-primary)", fg: "var(--dx-surface-page)" },
];

const CORE_TONES: ToneSpec[] = [
  { severity: "base", label: "base", token: "--dx-surface-band" },
  { severity: "primary", label: "primary", token: "--dx-brand" },
  { severity: "secondary", label: "secondary", token: "--dx-secondary" },
];

const STATUS_TONES: ToneSpec[] = [
  { severity: "info", label: "info", token: "--dx-info-dot" },
  { severity: "success", label: "success", token: "--dx-ok-dot" },
  { severity: "warning", label: "warning", token: "--dx-warn-dot" },
  { severity: "danger", label: "danger", token: "--dx-err-dot" },
];

const SHADES = ["lighter", "light", "dark", "darker"] as const;

const SERIES_TOKENS = Array.from({ length: 12 }, (_, idx) => {
  const n = idx + 1;
  return {
    token: `--dx-series-${n}`,
    value: `var(--dx-series-${n})`,
  };
});

interface UtilityColor {
  label: string;
  copyValue: string;
  bg: string;
  fg: string;
  color: string;
  border: string;
}

const UTILITY_COLORS: UtilityColor[] = [
  {
    label: "--dx-surface-page",
    copyValue: "var(--dx-surface-page)",
    bg: "var(--dx-surface-page)",
    fg: "var(--dx-ink-primary)",
    color: "var(--dx-surface-page)",
    border: "var(--dx-surface-page)",
  },
  {
    label: "--dx-surface-subtle",
    copyValue: "var(--dx-surface-subtle)",
    bg: "var(--dx-surface-subtle)",
    fg: "var(--dx-ink-primary)",
    color: "var(--dx-surface-subtle)",
    border: "var(--dx-surface-subtle)",
  },
  {
    label: "--dx-surface-band",
    copyValue: "var(--dx-surface-band)",
    bg: "var(--dx-surface-band)",
    fg: "var(--dx-ink-primary)",
    color: "var(--dx-surface-band)",
    border: "var(--dx-surface-band)",
  },
  {
    label: "--dx-surface-hover",
    copyValue: "var(--dx-surface-hover)",
    bg: "var(--dx-surface-hover)",
    fg: "var(--dx-ink-primary)",
    color: "var(--dx-surface-hover)",
    border: "var(--dx-surface-hover)",
  },
  {
    label: "--dx-surface-active",
    copyValue: "var(--dx-surface-active)",
    bg: "var(--dx-surface-active)",
    fg: "var(--dx-ink-primary)",
    color: "var(--dx-surface-active)",
    border: "var(--dx-surface-active)",
  },
  {
    label: "--dx-border-hairline",
    copyValue: "var(--dx-border-hairline)",
    bg: "var(--dx-border-hairline)",
    fg: "var(--dx-ink-primary)",
    color: "var(--dx-border-hairline)",
    border: "var(--dx-border-hairline)",
  },
  {
    label: "--dx-border-strong",
    copyValue: "var(--dx-border-strong)",
    bg: "var(--dx-border-strong)",
    fg: "var(--dx-ink-primary)",
    color: "var(--dx-border-strong)",
    border: "var(--dx-border-strong)",
  },
  {
    label: "--dx-ink-muted",
    copyValue: "var(--dx-ink-muted)",
    bg: "var(--dx-ink-muted)",
    fg: "var(--dx-on-brand)",
    color: "var(--dx-ink-muted)",
    border: "var(--dx-ink-muted)",
  },
  {
    label: "--dx-ink-secondary",
    copyValue: "var(--dx-ink-secondary)",
    bg: "var(--dx-ink-secondary)",
    fg: "var(--dx-on-brand)",
    color: "var(--dx-ink-secondary)",
    border: "var(--dx-ink-secondary)",
  },
  {
    label: "--dx-ink-heading",
    copyValue: "var(--dx-ink-heading)",
    bg: "var(--dx-ink-heading)",
    fg: "var(--dx-on-brand)",
    color: "var(--dx-ink-heading)",
    border: "var(--dx-ink-heading)",
  },
  {
    label: "--dx-ink-primary",
    copyValue: "var(--dx-ink-primary)",
    bg: "var(--dx-ink-primary)",
    fg: "var(--dx-surface-page)",
    color: "var(--dx-ink-primary)",
    border: "var(--dx-ink-primary)",
  },
  {
    label: "--dx-brand-soft",
    copyValue: "var(--dx-brand-soft)",
    bg: "var(--dx-brand-soft)",
    fg: "var(--dx-brand-text)",
    color: "var(--dx-brand-soft)",
    border: "var(--dx-brand-soft)",
  },
  {
    label: "--dx-brand",
    copyValue: "var(--dx-brand)",
    bg: "var(--dx-brand)",
    fg: "var(--dx-on-brand)",
    color: "var(--dx-brand)",
    border: "var(--dx-brand)",
  },
  {
    label: "--dx-brand-hover",
    copyValue: "var(--dx-brand-hover)",
    bg: "var(--dx-brand-hover)",
    fg: "var(--dx-on-brand)",
    color: "var(--dx-brand-hover)",
    border: "var(--dx-brand-hover)",
  },
  {
    label: "--dx-info-bg",
    copyValue: "var(--dx-info-bg)",
    bg: "var(--dx-info-bg)",
    fg: "var(--dx-info-text)",
    color: "var(--dx-info-bg)",
    border: "var(--dx-info-bg)",
  },
  {
    label: "--dx-info-dot",
    copyValue: "var(--dx-info-dot)",
    bg: "var(--dx-info-dot)",
    fg: "var(--dx-on-info)",
    color: "var(--dx-info-dot)",
    border: "var(--dx-info-dot)",
  },
  {
    label: "--dx-info-text",
    copyValue: "var(--dx-info-text)",
    bg: "var(--dx-info-text)",
    fg: "var(--dx-on-info)",
    color: "var(--dx-info-text)",
    border: "var(--dx-info-text)",
  },
  {
    label: "--dx-ok-bg",
    copyValue: "var(--dx-ok-bg)",
    bg: "var(--dx-ok-bg)",
    fg: "var(--dx-ok-text)",
    color: "var(--dx-ok-bg)",
    border: "var(--dx-ok-bg)",
  },
  {
    label: "--dx-ok-dot",
    copyValue: "var(--dx-ok-dot)",
    bg: "var(--dx-ok-dot)",
    fg: "var(--dx-on-ok)",
    color: "var(--dx-ok-dot)",
    border: "var(--dx-ok-dot)",
  },
  {
    label: "--dx-ok-text",
    copyValue: "var(--dx-ok-text)",
    bg: "var(--dx-ok-text)",
    fg: "var(--dx-on-ok)",
    color: "var(--dx-ok-text)",
    border: "var(--dx-ok-text)",
  },
  {
    label: "--dx-warn-bg",
    copyValue: "var(--dx-warn-bg)",
    bg: "var(--dx-warn-bg)",
    fg: "var(--dx-warn-text)",
    color: "var(--dx-warn-bg)",
    border: "var(--dx-warn-bg)",
  },
  {
    label: "--dx-warn-dot",
    copyValue: "var(--dx-warn-dot)",
    bg: "var(--dx-warn-dot)",
    fg: "var(--dx-on-warn)",
    color: "var(--dx-warn-dot)",
    border: "var(--dx-warn-dot)",
  },
  {
    label: "--dx-warn-text",
    copyValue: "var(--dx-warn-text)",
    bg: "var(--dx-warn-text)",
    fg: "var(--dx-on-warn)",
    color: "var(--dx-warn-text)",
    border: "var(--dx-warn-text)",
  },
  {
    label: "--dx-err-bg",
    copyValue: "var(--dx-err-bg)",
    bg: "var(--dx-err-bg)",
    fg: "var(--dx-err-text)",
    color: "var(--dx-err-bg)",
    border: "var(--dx-err-bg)",
  },
  {
    label: "--dx-err-dot",
    copyValue: "var(--dx-err-dot)",
    bg: "var(--dx-err-dot)",
    fg: "var(--dx-on-err)",
    color: "var(--dx-err-dot)",
    border: "var(--dx-err-dot)",
  },
  {
    label: "--dx-err-text",
    copyValue: "var(--dx-err-text)",
    bg: "var(--dx-err-text)",
    fg: "var(--dx-on-err)",
    color: "var(--dx-err-text)",
    border: "var(--dx-err-text)",
  },
  ...SERIES_TOKENS.map((s) => ({
    label: s.token,
    copyValue: s.value,
    bg: s.value,
    fg: "var(--dx-on-brand)",
    color: s.value,
    border: s.value,
  })),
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
          className={`dx-preview-swatch dx-preview-swatch--tone dx-tone--${tone.severity}`}
          onClick={() => onCopy(`var(${tone.token})`)}
          title={`Copy var(${tone.token})`}
        >
          <span>{tone.label}</span>
        </button>
      </div>
      <div className="dx-preview-swatch-group">
        {SHADES.map((shade) => (
          <button
            key={shade}
            type="button"
            className={`dx-preview-swatch dx-preview-swatch--compact dx-preview-swatch--tone dx-tone--${tone.severity} dx-shade--${shade}`}
            onClick={() => onCopy(`.dx-tone--${tone.severity}.dx-shade--${shade}`)}
            title={`Copy .dx-tone--${tone.severity}.dx-shade--${shade}`}
          >
            <span>
              {tone.label}-{shade}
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
              Root theme tokens, orthogonal tone shades, and data-visualization series colors.
              Switch the theme or color mode in the header to preview live values. Click any swatch
              to copy its token or class.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="theme-colors"
              title="Theme Colors"
              description="Neutral surface, border, and ink tokens alongside severity × shade tones from the orthogonal variant engine."
            >
              <Row gap={16}>
                <Column span={12} spanMD={3}>
                  <div className="dx-preview-swatch-group">
                    {NEUTRAL_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.token}
                        type="button"
                        className="dx-preview-swatch dx-preview-swatch--compact"
                        style={{ background: swatch.bg, color: swatch.fg }}
                        onClick={() => handleCopy(`var(${swatch.token})`)}
                        title={`Copy var(${swatch.token})`}
                      >
                        <span>{swatch.token}</span>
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
                {SERIES_TOKENS.map((s) => (
                  <button
                    key={s.token}
                    type="button"
                    className="dx-preview-series-item"
                    onClick={() => handleCopy(`var(${s.token})`)}
                    title={`Copy var(${s.token})`}
                  >
                    <span
                      className="dx-preview-series-chip"
                      style={{ background: s.value }}
                      aria-hidden="true"
                    />
                    <span className="dx-preview-series-label">{s.token}</span>
                  </button>
                ))}
              </div>
            </DemoSection>

            <DemoSection
              id="token-usage"
              title="Background, Text & Border Tokens"
              description="Compare token legibility as backgrounds, foreground text on light and dark surfaces, and 1px borders."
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
                          key={`bg-${item.label}`}
                          type="button"
                          className="dx-preview-color-row"
                          style={{ background: item.bg, color: item.fg }}
                          onClick={() => handleCopy(item.copyValue)}
                        >
                          {item.label}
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
                          key={`light-${item.label}`}
                          type="button"
                          className="dx-preview-color-row"
                          style={{ color: item.color }}
                          onClick={() => handleCopy(item.copyValue)}
                        >
                          {item.label}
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
                          key={`dark-${item.label}`}
                          type="button"
                          className="dx-preview-color-row"
                          style={{ color: item.color }}
                          onClick={() => handleCopy(item.copyValue)}
                        >
                          {item.label}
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
                          key={`border-${item.label}`}
                          type="button"
                          className="dx-preview-border-row"
                          style={{ borderColor: item.border }}
                          onClick={() => handleCopy(item.copyValue)}
                        >
                          {item.label}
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
            { id: "token-usage", label: "Background, Text & Border Tokens" },
          ]}
        />
      </aside>
    </div>
  );
}
