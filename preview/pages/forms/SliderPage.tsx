import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  Slider,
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
  { key: "Tab", action: "Navigate to a Slider handle." },
  { key: "ArrowRight / ArrowUp", action: "Increase the handle value by step." },
  { key: "ArrowLeft / ArrowDown", action: "Decrease the handle value by step." },
  { key: "Home", action: "Set the handle to min." },
  { key: "End", action: "Set the handle to max." },
];

export function SliderPage() {
  const [vol, setVol] = useState(40);
  const [balance, setBalance] = useState(0);
  const [stepped, setStepped] = useState(30);
  const [fineStep, setFineStep] = useState(2.5);
  const [range, setRange] = useState<[number, number]>([20, 80]);
  const [vertSingle, setVertSingle] = useState(65);
  const [vertRange, setVertRange] = useState<[number, number]>([25, 75]);
  const [eventVal, setEventVal] = useState(50);
  const [events, setEvents] = useState<string[]>([]);
  const focusRef = useRef<HTMLInputElement>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Slider", icon: "linear_scale" },
              ]}
            />
            <Text as="h1" variant="h2">
              Slider
            </Text>
            <Text variant="body2" muted>
              Range input for selecting a single numeric value or a bounded min/max pair, with custom step increments, horizontal or vertical orientation, and accessible handle labels.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic"
              title="Basic & Show Value"
              description="Bind value and onChange with showValue to display the current reading alongside the track."
            >
              <FormField label="Volume" helperText={`Selected: ${vol}%`}>
                <Slider
                  ref={focusRef}
                  value={vol}
                  onChange={setVol}
                  showValue
                  handleLabel="Volume level"
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="minmax-and-step"
              title="Negative Min/Max & Custom Steps"
              description="Configure negative ranges with min and max, and control granularity with integer or fractional step values."
            >
              <Stack gap={16}>
                <FormField label="Balance (-100 to 100)">
                  <Slider
                    min={-100}
                    max={100}
                    value={balance}
                    onChange={setBalance}
                    showValue
                    handleLabel="Audio balance"
                  />
                </FormField>
                <FormField label="Discrete Step (step=10)">
                  <Slider
                    min={0}
                    max={100}
                    step={10}
                    value={stepped}
                    onChange={setStepped}
                    showValue
                    handleLabel="Stepped slider"
                  />
                </FormField>
                <FormField label="Fractional Step (0 to 5, step=0.5)">
                  <Slider
                    min={0}
                    max={5}
                    step={0.5}
                    value={fineStep}
                    onChange={setFineStep}
                    showValue
                    handleLabel="Fractional slider"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="range"
              title="Range Slider"
              description="Enable range with rangeValue and onRangeChange for dual-handle selection with independent ARIA labels."
            >
              <FormField label="Price Range" helperText={`Range: $${range[0]} – $${range[1]}`}>
                <Slider
                  range
                  rangeValue={range}
                  onRangeChange={setRange}
                  showValue
                  aria-label="Price range"
                  minHandleLabel="Minimum price"
                  maxHandleLabel="Maximum price"
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="vertical"
              title="Vertical Orientation"
              description="Set orientation='vertical' for equalizer or vertical range controls."
            >
              <Stack orientation="horizontal" gap={40} align="end" wrap>
                <FormField label={`Single (${vertSingle})`}>
                  <Slider
                    orientation="vertical"
                    value={vertSingle}
                    onChange={setVertSingle}
                    showValue
                    handleLabel="Vertical level"
                  />
                </FormField>
                <FormField label={`Range (${vertRange[0]}–${vertRange[1]})`}>
                  <Slider
                    range
                    orientation="vertical"
                    rangeValue={vertRange}
                    onRangeChange={setVertRange}
                    showValue
                    aria-label="Vertical range"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="events-and-states"
              title="Events, Disabled, Read-Only & Focus Ref"
              description="Track changes in real time, lock interaction with disabled or readOnly, and focus the handle via ref."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" onClick={() => focusRef.current?.focus()}>
                    Focus Basic Slider via Ref
                  </Button>
                </Stack>
                <FormField label="Event Source">
                  <Slider
                    value={eventVal}
                    showValue
                    onChange={(v) => {
                      setEventVal(v);
                      logEvent(`onChange -> ${v}`);
                    }}
                    handleLabel="Event source slider"
                  />
                </FormField>
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Event Log
                      </Text>
                      {events.map((msg, i) => (
                        <Text key={`${msg}-${i}`} variant="caption" muted>
                          {msg}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
                <Stack orientation="horizontal" gap={24} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Disabled">
                      <Slider disabled value={45} showValue onChange={() => {}} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <Slider readOnly value={70} showValue onChange={() => {}} />
                    </FormField>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Native range keyboard support matching Radzen Blazor Slider behavior."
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

      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "basic", label: "Basic & Show Value" },
            { id: "minmax-and-step", label: "Min/Max & Steps" },
            { id: "range", label: "Range Slider" },
            { id: "vertical", label: "Vertical Orientation" },
            { id: "events-and-states", label: "Events & States" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
