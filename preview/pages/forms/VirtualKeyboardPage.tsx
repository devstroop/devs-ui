import { useState } from "react";
import {
  Breadcrumb,
  Button,
  FormField,
  SelectBar,
  Stack,
  Text,
  TextBox,
  Toc,
  VirtualKeyboard,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

type AlphaLayout = "qwerty" | "qwertz" | "azerty";

const LOCALE_OPTIONS: Array<{ label: string; value: AlphaLayout }> = [
  { label: "QWERTY", value: "qwerty" },
  { label: "QWERTZ", value: "qwertz" },
  { label: "AZERTY", value: "azerty" },
];

const CUSTOM_UNIT_ROWS = [
  ["1", "2", "3", "°C"],
  ["4", "5", "6", "bar"],
  ["7", "8", "9", "mm"],
  ["0", ".", "±", "kg"],
];

export function VirtualKeyboardPage({ onAction }: { onAction: (msg: string) => void }) {
  const [val, setVal] = useState("");
  const [localeLayout, setLocaleLayout] = useState<AlphaLayout>("qwerty");
  const [customVal, setCustomVal] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [placement, setPlacement] = useState<"bottom" | "top">("bottom");

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "VirtualKeyboard", icon: "keyboard" },
              ]}
            />
            <Text as="h1" variant="h2">
              VirtualKeyboard
            </Text>
            <Text variant="body2" muted>
              On-screen keyboard for touch HMI, kiosk, and POS workflows with QWERTY/QWERTZ/AZERTY presets, numeric keypad, custom multi-character rows, and inline or popup placement.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="numeric-inline"
              title="Inline Numeric Keypad"
              description="Use layout='numeric' with decimalSeparator to match regional number formats."
            >
              <Stack gap={12}>
                <FormField label="Input">
                  <TextBox value={val} onChange={setVal} placeholder="Tap keys below…" />
                </FormField>
                <VirtualKeyboard
                  layout="numeric"
                  decimalSeparator=","
                  onKey={(k) => setVal((v) => v + k)}
                  onBackspace={() => setVal((v) => v.slice(0, -1))}
                  onClear={() => setVal("")}
                  onEnter={() => onAction(`Submitted: ${val}`)}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="locale-layouts"
              title="Locale-Aware Alphanumeric Layouts"
              description="Switch between built-in qwerty, qwertz, and azerty presets with Shift support."
            >
              <Stack gap={12}>
                <SelectBar
                  options={LOCALE_OPTIONS}
                  value={localeLayout}
                  onChange={(next) => setLocaleLayout(next as AlphaLayout)}
                />
                <VirtualKeyboard
                  layout={localeLayout}
                  ariaLabel={`${localeLayout.toUpperCase()} virtual keyboard`}
                  onKey={(k) => setVal((v) => v + k)}
                  onBackspace={() => setVal((v) => v.slice(0, -1))}
                  onClear={() => setVal("")}
                  onTab={() => onAction("Tab pressed")}
                  onEnter={() => onAction(`Submitted: ${val}`)}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-layout"
              title="Custom Key Layout"
              description="Pass customLayout for multi-character tokens such as units of measure or HMI symbols."
            >
              <Stack gap={12}>
                <FormField label="Measurement">
                  <TextBox
                    value={customVal}
                    onChange={setCustomVal}
                    placeholder="Enter value and unit…"
                  />
                </FormField>
                <VirtualKeyboard
                  customLayout={CUSTOM_UNIT_ROWS}
                  ariaLabel="Custom unit keyboard"
                  onKey={(k) => setCustomVal((v) => v + k)}
                  onBackspace={() => setCustomVal((v) => v.slice(0, -1))}
                  onClear={() => setCustomVal("")}
                  onEnter={() => onAction(`Measurement: ${customVal}`)}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="popup-placement"
              title="Popup Placement"
              description="Render as a bottom or top popup overlay with an explicit onClose callback."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <Button size="sm" onClick={() => setShowPopup((v) => !v)}>
                    {showPopup ? "Hide Popup Keyboard" : "Show Popup Keyboard"}
                  </Button>
                  <SelectBar
                    options={[
                      { label: "Bottom", value: "bottom" },
                      { label: "Top", value: "top" },
                    ]}
                    value={placement}
                    onChange={(next) => setPlacement(next as "bottom" | "top")}
                  />
                </Stack>
                {showPopup ? (
                  <VirtualKeyboard
                    type="popup"
                    placement={placement}
                    onKey={(k) => setVal((v) => v + k)}
                    onBackspace={() => setVal((v) => v.slice(0, -1))}
                    onClear={() => setVal("")}
                    onEnter={() => onAction(`Submitted: ${val}`)}
                    onClose={() => setShowPopup(false)}
                  />
                ) : null}
              </Stack>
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
            { id: "numeric-inline", label: "Numeric Keypad" },
            { id: "locale-layouts", label: "Locale Layouts" },
            { id: "custom-layout", label: "Custom Layout" },
            { id: "popup-placement", label: "Popup Placement" },
          ]}
        />
      </aside>
    </div>
  );
}
