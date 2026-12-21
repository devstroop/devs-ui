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
  { token: "--ui-surface-page", bg: "var(--ui-surface-page)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-surface-card", bg: "var(--ui-surface-card)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-surface-subtle", bg: "var(--ui-surface-subtle)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-surface-band", bg: "var(--ui-surface-band)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-surface-hover", bg: "var(--ui-surface-hover)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-surface-active", bg: "var(--ui-surface-active)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-border-hairline", bg: "var(--ui-border-hairline)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-border-strong", bg: "var(--ui-border-strong)", fg: "var(--ui-ink-primary)" },
  { token: "--ui-ink-muted", bg: "var(--ui-ink-muted)", fg: "var(--ui-on-brand)" },
  { token: "--ui-ink-secondary", bg: "var(--ui-ink-secondary)", fg: "var(--ui-on-brand)" },
  { token: "--ui-ink-heading", bg: "var(--ui-ink-heading)", fg: "var(--ui-on-brand)" },
  { token: "--ui-ink-primary", bg: "var(--ui-ink-primary)", fg: "var(--ui-surface-page)" },
];

const CORE_TONES: ToneSpec[] = [
  { severity: "base", label: "base", token: "--ui-surface-band" },
  { severity: "primary", label: "primary", token: "--ui-brand" },
  { severity: "secondary", label: "secondary", token: "--ui-secondary" },
];

const STATUS_TONES: ToneSpec[] = [
  { severity: "info", label: "info", token: "--ui-info-dot" },
  { severity: "success", label: "success", token: "--ui-ok-dot" },
  { severity: "warning", label: "warning", token: "--ui-warn-dot" },
  { severity: "danger", label: "danger", token: "--ui-err-dot" },
];

const SHADES = ["lighter", "light", "dark", "darker"] as const;

const SERIES_TOKENS = Array.from({ length: 12 }, (_, idx) => {
  const n = idx + 1;
  return {
    token: `--ui-series-${n}`,
    value: `var(--ui-series-${n})`,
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
    label: "--ui-surface-page",
    copyValue: "var(--ui-surface-page)",
    bg: "var(--ui-surface-page)",
    fg: "var(--ui-ink-primary)",
    color: "var(--ui-surface-page)",
    border: "var(--ui-surface-page)",
  },
  {
    label: "--ui-surface-subtle",
    copyValue: "var(--ui-surface-subtle)",
    bg: "var(--ui-surface-subtle)",
    fg: "var(--ui-ink-primary)",
    color: "var(--ui-surface-subtle)",
    border: "var(--ui-surface-subtle)",
  },
  {
    label: "--ui-surface-band",
    copyValue: "var(--ui-surface-band)",
    bg: "var(--ui-surface-band)",
    fg: "var(--ui-ink-primary)",
    color: "var(--ui-surface-band)",
    border: "var(--ui-surface-band)",
  },
  {
    label: "--ui-surface-hover",
    copyValue: "var(--ui-surface-hover)",
    bg: "var(--ui-surface-hover)",
    fg: "var(--ui-ink-primary)",
    color: "var(--ui-surface-hover)",
    border: "var(--ui-surface-hover)",
  },
  {
    label: "--ui-surface-active",
    copyValue: "var(--ui-surface-active)",
    bg: "var(--ui-surface-active)",
    fg: "var(--ui-ink-primary)",
    color: "var(--ui-surface-active)",
    border: "var(--ui-surface-active)",
  },
  {
    label: "--ui-border-hairline",
    copyValue: "var(--ui-border-hairline)",
    bg: "var(--ui-border-hairline)",
    fg: "var(--ui-ink-primary)",
    color: "var(--ui-border-hairline)",
    border: "var(--ui-border-hairline)",
  },
  {
    label: "--ui-border-strong",
    copyValue: "var(--ui-border-strong)",
    bg: "var(--ui-border-strong)",
    fg: "var(--ui-ink-primary)",
    color: "var(--ui-border-strong)",
    border: "var(--ui-border-strong)",
  },
  {
    label: "--ui-ink-muted",
    copyValue: "var(--ui-ink-muted)",
    bg: "var(--ui-ink-muted)",
    fg: "var(--ui-on-brand)",
    color: "var(--ui-ink-muted)",
    border: "var(--ui-ink-muted)",
  },
  {
    label: "--ui-ink-secondary",
    copyValue: "var(--ui-ink-secondary)",
    bg: "var(--ui-ink-secondary)",
    fg: "var(--ui-on-brand)",
    color: "var(--ui-ink-secondary)",
    border: "var(--ui-ink-secondary)",
  },
  {
    label: "--ui-ink-heading",
    copyValue: "var(--ui-ink-heading)",
    bg: "var(--ui-ink-heading)",
    fg: "var(--ui-on-brand)",
    color: "var(--ui-ink-heading)",
    border: "var(--ui-ink-heading)",
  },
  {
    label: "--ui-ink-primary",
    copyValue: "var(--ui-ink-primary)",
    bg: "var(--ui-ink-primary)",
    fg: "var(--ui-surface-page)",
    color: "var(--ui-ink-primary)",
    border: "var(--ui-ink-primary)",
  },
  {
    label: "--ui-brand-soft",
    copyValue: "var(--ui-brand-soft)",
    bg: "var(--ui-brand-soft)",
    fg: "var(--ui-brand-text)",
    color: "var(--ui-brand-soft)",
    border: "var(--ui-brand-soft)",
  },
  {
    label: "--ui-brand",
    copyValue: "var(--ui-brand)",
    bg: "var(--ui-brand)",
    fg: "var(--ui-on-brand)",
    color: "var(--ui-brand)",
    border: "var(--ui-brand)",
  },
  {
    label: "--ui-brand-hover",
    copyValue: "var(--ui-brand-hover)",
    bg: "var(--ui-brand-hover)",
    fg: "var(--ui-on-brand)",
    color: "var(--ui-brand-hover)",
    border: "var(--ui-brand-hover)",
  },
  {
    label: "--ui-info-bg",
    copyValue: "var(--ui-info-bg)",
    bg: "var(--ui-info-bg)",
    fg: "var(--ui-info-text)",
    color: "var(--ui-info-bg)",
    border: "var(--ui-info-bg)",
  },
  {
    label: "--ui-info-dot",
    copyValue: "var(--ui-info-dot)",
    bg: "var(--ui-info-dot)",
    fg: "var(--ui-on-info)",
    color: "var(--ui-info-dot)",
    border: "var(--ui-info-dot)",
  },
  {
    label: "--ui-info-text",
    copyValue: "var(--ui-info-text)",
    bg: "var(--ui-info-text)",
    fg: "var(--ui-on-info)",
    color: "var(--ui-info-text)",
    border: "var(--ui-info-text)",
  },
  {
    label: "--ui-ok-bg",
    copyValue: "var(--ui-ok-bg)",
    bg: "var(--ui-ok-bg)",
    fg: "var(--ui-ok-text)",
    color: "var(--ui-ok-bg)",
    border: "var(--ui-ok-bg)",
  },
  {
    label: "--ui-ok-dot",
    copyValue: "var(--ui-ok-dot)",
    bg: "var(--ui-ok-dot)",
    fg: "var(--ui-on-ok)",
    color: "var(--ui-ok-dot)",
    border: "var(--ui-ok-dot)",
  },
  {
    label: "--ui-ok-text",
    copyValue: "var(--ui-ok-text)",
    bg: "var(--ui-ok-text)",
    fg: "var(--ui-on-ok)",
    color: "var(--ui-ok-text)",
    border: "var(--ui-ok-text)",
  },
  {
    label: "--ui-warn-bg",
    copyValue: "var(--ui-warn-bg)",
    bg: "var(--ui-warn-bg)",
    fg: "var(--ui-warn-text)",
    color: "var(--ui-warn-bg)",
    border: "var(--ui-warn-bg)",
  },
  {
    label: "--ui-warn-dot",
    copyValue: "var(--ui-warn-dot)",
    bg: "var(--ui-warn-dot)",
    fg: "var(--ui-on-warn)",
    color: "var(--ui-warn-dot)",
    border: "var(--ui-warn-dot)",
  },
  {
    label: "--ui-warn-text",
    copyValue: "var(--ui-warn-text)",
    bg: "var(--ui-warn-text)",
    fg: "var(--ui-on-warn)",
    color: "var(--ui-warn-text)",
    border: "var(--ui-warn-text)",
  },
  {
    label: "--ui-err-bg",
    copyValue: "var(--ui-err-bg)",
    bg: "var(--ui-err-bg)",
    fg: "var(--ui-err-text)",
    color: "var(--ui-err-bg)",
    border: "var(--ui-err-bg)",
  },
  {
    label: "--ui-err-dot",
    copyValue: "var(--ui-err-dot)",
    bg: "var(--ui-err-dot)",
    fg: "var(--ui-on-err)",
    color: "var(--ui-err-dot)",
    border: "var(--ui-err-dot)",
  },
  {
    label: "--ui-err-text",
    copyValue: "var(--ui-err-text)",
    bg: "var(--ui-err-text)",
    fg: "var(--ui-on-err)",
    color: "var(--ui-err-text)",
    border: "var(--ui-err-text)",
  },
  ...SERIES_TOKENS.map((s) => ({
    label: s.token,
    copyValue: s.value,
    bg: s.value,
    fg: "var(--ui-on-brand)",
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
      <div className="ui-preview-swatch-group">
        <button
          type="button"
          className={`ui-preview-swatch ui-preview-swatch--tone ui-tone--${tone.severity}`}
          onClick={() => onCopy(`var(${tone.token})`)}
          title={`Copy var(${tone.token})`}
        >
          <span>{tone.label}</span>
        </button>
      </div>
      <div className="ui-preview-swatch-group">
        {SHADES.map((shade) => (
          <button
            key={shade}
            type="button"
            className={`ui-preview-swatch ui-preview-swatch--compact ui-preview-swatch--tone ui-tone--${tone.severity} ui-shade--${shade}`}
            onClick={() => onCopy(`.ui-tone--${tone.severity}.ui-shade--${shade}`)}
            title={`Copy .ui-tone--${tone.severity}.ui-shade--${shade}`}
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
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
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
                  <div className="ui-preview-swatch-group">
                    {NEUTRAL_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.token}
                        type="button"
                        className="ui-preview-swatch ui-preview-swatch--compact"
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
              description="Twelve ordered chart and data-visualization palette tokens (--ui-series-1 through --ui-series-12)."
            >
              <div className="ui-preview-series-strip">
                {SERIES_TOKENS.map((s) => (
                  <button
                    key={s.token}
                    type="button"
                    className="ui-preview-series-item"
                    onClick={() => handleCopy(`var(${s.token})`)}
                    title={`Copy var(${s.token})`}
                  >
                    <span
                      className="ui-preview-series-chip"
                      style={{ background: s.value }}
                      aria-hidden="true"
                    />
                    <span className="ui-preview-series-label">{s.token}</span>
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
                    <div className="ui-preview-color-list">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`bg-${item.label}`}
                          type="button"
                          className="ui-preview-color-row"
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
                    <div className="ui-preview-color-list ui-preview-color-list--light">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`light-${item.label}`}
                          type="button"
                          className="ui-preview-color-row"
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
                    <div className="ui-preview-color-list ui-preview-color-list--dark">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`dark-${item.label}`}
                          type="button"
                          className="ui-preview-color-row"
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
                    <div className="ui-preview-border-list">
                      {UTILITY_COLORS.map((item) => (
                        <button
                          key={`border-${item.label}`}
                          type="button"
                          className="ui-preview-border-row"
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
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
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
