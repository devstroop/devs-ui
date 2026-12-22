import { useState } from "react";
import {
  Breadcrumb,
  Card,
  CheckBox,
  ColorPicker,
  ColorPickerItem,
  type ColorPickerSize,
  Column,
  Row,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Navigate to the ColorPicker trigger or across controls inside the open popup." },
  { key: "Shift + Tab", action: "Navigate backward across available pickers or predefined swatches." },
  { key: "Space / Enter", action: "Open or close the ColorPicker popup, or select a focused swatch." },
  { key: "Arrow keys (Saturation)", action: "Adjust saturation (Left/Right) and brightness (Up/Down) in the 2D pad." },
  { key: "Left / Right (Hue)", action: "Shift hue along the 0°–360° spectrum." },
  { key: "Left / Right (Alpha)", action: "Adjust opacity from 0% to 100%." },
  { key: "Up / Down (RGBA inputs)", action: "Increment or decrement Red, Green, Blue, or Alpha numeric channels." },
  { key: "Escape", action: "Close the popup (reverting uncommitted changes when Show OK button is active) and restore trigger focus." },
];

const SIZE_DEMOS: { label: string; size: ColorPickerSize }[] = [
  { label: "Large", size: "lg" },
  { label: "Medium", size: "md" },
  { label: "Small", size: "sm" },
  { label: "Extra Small", size: "xs" },
];

export function ColorPickerPage() {
  const [color, setColor] = useState("#0051c3");
  const [showHSV, setShowHSV] = useState(true);
  const [showRGBA, setShowRGBA] = useState(true);
  const [showColors, setShowColors] = useState(true);
  const [showButton, setShowButton] = useState(false);
  const [showArrow, setShowArrow] = useState(true);
  const [events, setEvents] = useState<string[]>([]);

  const [sizeColor, setSizeColor] = useState("#dc2626");
  const [brandColor, setBrandColor] = useState("#059669");

  const handleColorChange = (next: string) => {
    setColor(next);
    setEvents((prev) => [`Value changed to: ${next}`, ...prev].slice(0, 5));
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "ColorPicker", icon: "palette" },
              ]}
            />
            <Text as="h1" variant="h2">
              ColorPicker
            </Text>
            <Text variant="body2" muted>
              Popup color selector supporting 2D HSV saturation/brightness, hue and opacity sliders, Hex and RGBA channel inputs, predefined or custom swatches, and optional OK confirmation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="configuration"
              title="ColorPicker Configuration"
              description="Toggle showHSV, showRGBA, showColors, showButton, and showArrow to customize the popup."
            >
              <Stack gap={16}>
                <Card variant="outlined" padding="sm">
                  <Stack orientation="horizontal" gap={16} wrap align="center">
                    <CheckBox checked={showHSV} onChange={setShowHSV} label="Show HSV picker" />
                    <CheckBox checked={showRGBA} onChange={setShowRGBA} label="Show RGBA picker" />
                    <CheckBox checked={showColors} onChange={setShowColors} label="Show Predefined colors" />
                    <CheckBox checked={showButton} onChange={setShowButton} label="Show OK button" />
                    <CheckBox checked={showArrow} onChange={setShowArrow} label="Show arrow" />
                  </Stack>
                </Card>

                <Row columns={1} columnsMD={2} gap={16}>
                  <Column span={1}>
                    <Card variant="flat" padding="lg">
                      <Stack align="center" justify="center" gap={8}>
                        <svg
                          viewBox="0 0 160 120"
                          width="180"
                          height="135"
                          aria-label="Live color preview badge"
                        >
                          <rect
                            x="14"
                            y="14"
                            width="132"
                            height="92"
                            rx="18"
                            fill={color}
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeOpacity="0.2"
                          />
                          <circle cx="52" cy="60" r="18" fill="white" fillOpacity="0.22" />
                          <rect x="80" y="46" width="46" height="10" rx="5" fill="white" fillOpacity="0.85" />
                          <rect x="80" y="64" width="32" height="8" rx="4" fill="white" fillOpacity="0.55" />
                        </svg>
                        <Text variant="caption" muted>
                          Selected: <code>{color}</code>
                        </Text>
                      </Stack>
                    </Card>
                  </Column>

                  <Column span={1}>
                    <Stack gap={12} justify="center">
                      <Text variant="subtitle1">Choose surface color</Text>
                      <Stack orientation="horizontal" gap={12} align="center">
                        <ColorPicker
                          value={color}
                          onChange={handleColorChange}
                          showHSV={showHSV}
                          showRGBA={showRGBA}
                          showColors={showColors}
                          showButton={showButton}
                          showArrow={showArrow}
                        />
                        <Text variant="body2" muted>
                          {color}
                        </Text>
                      </Stack>
                      {events.length > 0 ? (
                        <Card variant="outlined" padding="sm">
                          <Stack gap={4}>
                            <Text variant="overline" muted>Recent changes</Text>
                            {events.map((msg, i) => (
                              <Text key={`${msg}-${i}`} variant="caption" muted>
                                {msg}
                              </Text>
                            ))}
                          </Stack>
                        </Card>
                      ) : null}
                    </Stack>
                  </Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="ColorPicker Sizes"
              description="Use size to match compact toolbars or spacious form layouts (lg, md, sm, xs)."
            >
              <Stack gap={12}>
                {SIZE_DEMOS.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center">
                    <div style={{ width: 96 }}>
                      <Text variant="body2">{label}</Text>
                    </div>
                    <ColorPicker value={sizeColor} onChange={setSizeColor} size={size} />
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-swatches"
              title="Custom Swatches & Icon Trigger"
              description="Pass ColorPickerItem children for a curated brand palette, and set icon to embed a leading symbol inside the trigger."
            >
              <Stack orientation="horizontal" gap={16} align="center" wrap>
                <ColorPicker
                  value={brandColor}
                  onChange={setBrandColor}
                  icon="format_color_fill"
                  showHSV={false}
                  showRGBA={false}
                >
                  <ColorPickerItem value="#0051c3" label="Cobalt" />
                  <ColorPickerItem value="#059669" label="Emerald" />
                  <ColorPickerItem value="#d97706" label="Amber" />
                  <ColorPickerItem value="#dc2626" label="Crimson" />
                  <ColorPickerItem value="#7c3aed" label="Violet" />
                  <ColorPickerItem value="#0891b2" label="Cyan" />
                  <ColorPickerItem value="#1d1f20" label="Ink" />
                </ColorPicker>
                <Text variant="body2" muted>
                  Palette-only picker: <code>{brandColor}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Full keyboard support across the trigger, 2D saturation pad, hue/alpha sliders, RGBA inputs, and swatch buttons."
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Key</TableHeaderCell>
                    <TableHeaderCell>Action</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KEYBOARD_SHORTCUTS.map((row) => (
                    <TableRow key={row.key}>
                      <TableCell>
                        <code>{row.key}</code>
                      </TableCell>
                      <TableCell>{row.action}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
            { id: "configuration", label: "Configuration" },
            { id: "sizes", label: "Sizes" },
            { id: "custom-swatches", label: "Custom Swatches & Icon" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
