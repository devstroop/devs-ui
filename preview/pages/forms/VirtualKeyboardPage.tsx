import { useState } from "react";
import {
  Breadcrumb,
  FormField,
  Numeric,
  Password,
  SelectBar,
  Stack,
  Text,
  TextArea,
  TextBox,
  Toc,
  VirtualKeyboard,
  type VirtualKeyboardPlacement,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

type AlphaLayout = "qwerty" | "qwertz" | "azerty";

const LOCALE_OPTIONS: Array<{ label: string; value: AlphaLayout }> = [
  { label: "QWERTY", value: "qwerty" },
  { label: "QWERTZ", value: "qwertz" },
  { label: "AZERTY", value: "azerty" },
];

const PLACEMENT_OPTIONS: Array<{ label: string; value: VirtualKeyboardPlacement }> = [
  { label: "Auto", value: "auto" },
  { label: "Bottom", value: "bottom" },
  { label: "Top", value: "top" },
];

const CUSTOM_UNIT_ROWS = [
  ["7", "8", "9", "°C"],
  ["4", "5", "6", "bar"],
  ["1", "2", "3", "mm"],
  ["0", "{decimal}", "±", "kg"],
  ["{shift}", "{clear}", "{backspace}", "{enter}"],
];

const CUSTOM_UNIT_SHIFT_ROWS = [
  ["7", "8", "9", "°F"],
  ["4", "5", "6", "psi"],
  ["1", "2", "3", "cm"],
  ["0", "{decimal}", "μ", "lb"],
  ["{shift}", "{clear}", "{backspace}", "{enter}"],
];

export function VirtualKeyboardPage({ onAction }: { onAction: (msg: string) => void }) {
  const [batchName, setBatchName] = useState("Batch 42");
  const [quantity, setQuantity] = useState<number | null>(10);
  const [notes, setNotes] = useState("");
  const [setpoint, setSetpoint] = useState("");
  const [allVal, setAllVal] = useState("");
  const [placement, setPlacement] = useState<VirtualKeyboardPlacement>("auto");
  const [operatorName, setOperatorName] = useState("");
  const [customVal, setCustomVal] = useState("10");
  const [localeLayout, setLocaleLayout] = useState<AlphaLayout>("qwerty");
  const [localeVal, setLocaleVal] = useState("");
  const [pin, setPin] = useState("");

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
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
              A theme-consistent on-screen keyboard for touch HMI, kiosk, and POS scenarios. Wrap inputs with type='popup' to open automatically when focused, or use type='inline' for an always-visible keyboard.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="attach-on-focus"
              title="Attach to Inputs"
              description="Wrap TextBox, Numeric, and TextArea inside VirtualKeyboard with type='popup'. Focusing any input opens the keyboard and updates React state directly."
            >
              <Stack gap={12}>
                <VirtualKeyboard type="popup" placement="bottom" ariaLabel="Attached keyboard">
                  <Stack orientation="horizontal" gap={12} align="end" wrap>
                    <FormField label="Batch name">
                      <TextBox
                        value={batchName}
                        onChange={setBatchName}
                        inputMode="none"
                        placeholder="Batch name"
                      />
                    </FormField>
                    <FormField label="Quantity">
                      <Numeric
                        value={quantity}
                        onChange={setQuantity}
                        inputMode="none"
                      />
                    </FormField>
                    <FormField label="Notes">
                      <TextArea
                        value={notes}
                        onChange={setNotes}
                        rows={1}
                        inputMode="none"
                        placeholder="Optional notes"
                      />
                    </FormField>
                  </Stack>
                </VirtualKeyboard>
                <Text variant="body2" muted>
                  Name: {batchName}; Quantity: {quantity ?? ""}; Notes: {notes}
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="numeric-inline"
              title="Numeric Keypad"
              description="Focus the input to open a calculator-order numeric keypad (7–9 on top) with minus sign, clear, backspace, enter, and locale-aware or overridden decimalSeparator."
            >
              <VirtualKeyboard
                type="popup"
                placement="auto"
                layout="numeric"
                decimalSeparator=","
                ariaLabel="Numeric keypad"
                onEnter={() => onAction(`Setpoint: ${setpoint}`)}
              >
                <FormField label="Setpoint">
                  <TextBox
                    value={setpoint}
                    onChange={setSetpoint}
                    inputMode="none"
                    placeholder="Focus to open numpad…"
                  />
                </FormField>
              </VirtualKeyboard>
            </DemoSection>

            <DemoSection
              id="combined-all"
              title="Combined Alphanumeric + Numpad"
              description="Focus the input to open the alphanumeric keyboard and numeric keypad side by side in a bottom bar."
            >
              <VirtualKeyboard
                type="popup"
                placement="bottom"
                layout="all"
                ariaLabel="Combined virtual keyboard"
                onEnter={() => onAction(`Combined: ${allVal}`)}
              >
                <FormField label="SKU / Quantity">
                  <TextBox
                    value={allVal}
                    onChange={setAllVal}
                    inputMode="none"
                    placeholder="Focus to open combined keyboard…"
                  />
                </FormField>
              </VirtualKeyboard>
            </DemoSection>

            <DemoSection
              id="placement"
              title="Keyboard Placement"
              description="Use placement='auto' to anchor next to the focused input, or 'bottom' / 'top' for a bar fixed to the viewport edge."
            >
              <Stack gap={12}>
                <SelectBar
                  options={PLACEMENT_OPTIONS}
                  value={placement}
                  onChange={(next) => setPlacement(next as VirtualKeyboardPlacement)}
                />
                <VirtualKeyboard type="popup" placement={placement} ariaLabel="Placement keyboard">
                  <FormField label="Operator name">
                    <TextBox
                      value={operatorName}
                      onChange={setOperatorName}
                      inputMode="none"
                      placeholder="Focus to open keyboard…"
                    />
                  </FormField>
                </VirtualKeyboard>
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-layout"
              title="Custom Key Layout"
              description="Focus the input to open a custom keyboard with multi-character tokens, inline special keys ({decimal}, {shift}, {clear}, {backspace}, {enter}), and customShiftLayout to toggle metric/imperial units."
            >
              <VirtualKeyboard
                type="popup"
                placement="auto"
                customLayout={CUSTOM_UNIT_ROWS}
                customShiftLayout={CUSTOM_UNIT_SHIFT_ROWS}
                ariaLabel="Custom unit keyboard"
                onEnter={() => onAction(`Measurement: ${customVal}`)}
              >
                <FormField label="Setpoint with unit">
                  <TextBox
                    value={customVal}
                    onChange={setCustomVal}
                    inputMode="none"
                    placeholder="Focus to open unit keyboard…"
                  />
                </FormField>
              </VirtualKeyboard>
            </DemoSection>

            <DemoSection
              id="locale-layouts"
              title="Locale-Aware Layouts"
              description="Switch between built-in qwerty, qwertz, and azerty presets, then focus the input to open the keyboard. Shift toggles uppercase, diacritics, and symbol rows."
            >
              <Stack gap={12}>
                <SelectBar
                  options={LOCALE_OPTIONS}
                  value={localeLayout}
                  onChange={(next) => setLocaleLayout(next as AlphaLayout)}
                />
                <VirtualKeyboard
                  type="popup"
                  placement="auto"
                  layout={localeLayout}
                  ariaLabel={`${localeLayout.toUpperCase()} virtual keyboard`}
                  onTab={() => onAction("Tab pressed")}
                  onEnter={() => onAction(`Text: ${localeVal}`)}
                >
                  <FormField label="Product description">
                    <TextBox
                      value={localeVal}
                      onChange={setLocaleVal}
                      inputMode="none"
                      placeholder="Focus to open locale keyboard…"
                    />
                  </FormField>
                </VirtualKeyboard>
              </Stack>
            </DemoSection>

            <DemoSection
              id="inline-pin"
              title="Inline Keyboard (PIN Entry)"
              description="Set type='inline' to render an always-visible numeric keypad paired with a masked Password field. Keys type into the first input even before tapping it."
            >
              <div style={{ maxWidth: 260, marginInline: "auto" }}>
                <VirtualKeyboard
                  type="inline"
                  layout="numeric"
                  ariaLabel="PIN keypad"
                  onEnter={() => onAction(`PIN length: ${pin.length}`)}
                >
                  <FormField label="Access code">
                    <Password
                      value={pin}
                      onChange={setPin}
                      autoComplete="off"
                      inputMode="none"
                      placeholder="Enter access code…"
                    />
                  </FormField>
                </VirtualKeyboard>
              </div>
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
            { id: "attach-on-focus", label: "Attach to Inputs" },
            { id: "numeric-inline", label: "Numeric Keypad" },
            { id: "combined-all", label: "Combined Mode" },
            { id: "placement", label: "Placement" },
            { id: "custom-layout", label: "Custom Layout" },
            { id: "locale-layouts", label: "Locale Layouts" },
            { id: "inline-pin", label: "Inline PIN" },
          ]}
        />
      </aside>
    </div>
  );
}
