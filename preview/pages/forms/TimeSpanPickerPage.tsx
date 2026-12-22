import { useState } from "react";
import {
  Breadcrumb,
  FormField,
  Row,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  TimeSpanPicker,
  Toc,
  type TimeSpanValue,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to the TimeSpanPicker input or trigger button." },
  { key: "Enter / Alt + ArrowDown", action: "Commit typed input or open the duration popup." },
  { key: "Tab / Shift + Tab", action: "Move between unit fields inside the open popup." },
  { key: "Esc", action: "Close the popup and restore focus to the input." },
];

export function TimeSpanPickerPage() {
  const [span, setSpan] = useState<TimeSpanValue>({ hours: 1, minutes: 30, seconds: 0 });
  const [bounded, setBounded] = useState<TimeSpanValue>({ hours: 2, minutes: 0, seconds: 0 });
  const [signed, setSigned] = useState<TimeSpanValue>({
    hours: 0,
    minutes: 45,
    seconds: 0,
    negative: true,
  });
  const [inlineSpan, setInlineSpan] = useState<TimeSpanValue>({
    days: 1,
    hours: 4,
    minutes: 15,
    seconds: 0,
  });
  const [configured, setConfigured] = useState<TimeSpanValue>({
    days: 0,
    hours: 2,
    minutes: 30,
    seconds: 15,
    milliseconds: 250,
  });
  const [formatted, setFormatted] = useState<TimeSpanValue>({ hours: 3, minutes: 45, seconds: 0 });
  const [events, setEvents] = useState<string[]>([]);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={20}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "TimeSpanPicker", icon: "schedule" },
              ]}
            />
            <Text as="h1" variant="h2">
              TimeSpanPicker
            </Text>
            <Text muted>
              Duration picker with popup and inline modes, min/max clamping, negative sign toggle,
              configurable unit precision &amp; steps, and custom formatting/parsing.
            </Text>
          </Stack>

          <DemoSection
            id="basic-and-events"
            title="Bind Value & Change Events"
            description="Type a duration (such as 02:15:00 or 1h 30m) or open the popup to adjust units."
          >
            <Stack gap={10}>
              <Row minColumnWidth={240} gap={16}>
                <FormField label="Maintenance Window (allowClear)">
                  <TimeSpanPicker
                    value={span}
                    allowClear
                    onChange={(next) => {
                      setSpan(next);
                      setEvents((prev) =>
                        [
                          `Changed -> ${next.negative ? "-" : ""}${next.hours}h ${next.minutes}m ${next.seconds}s`,
                          ...prev,
                        ].slice(0, 5),
                      );
                    }}
                  />
                </FormField>
              </Row>
              {events.length > 0 ? (
                <Stack gap={4}>
                  <Text variant="overline" muted>
                    Recent Events
                  </Text>
                  {events.map((ev, idx) => (
                    <Text key={`${ev}-${idx}`} variant="caption" muted>
                      {ev}
                    </Text>
                  ))}
                </Stack>
              ) : null}
            </Stack>
          </DemoSection>

          <DemoSection
            id="min-max-and-sign"
            title="Min/Max Clamping & Negative Durations"
            description="When min is >= 0 the +/- sign toggle is hidden automatically. Enable allowNegative (or a negative min) to allow negative offsets."
          >
            <Row minColumnWidth={240} gap={16}>
              <FormField label="0h to 12h (sign toggle hidden)">
                <TimeSpanPicker
                  value={bounded}
                  min={{ hours: 0, minutes: 0, seconds: 0 }}
                  max={{ hours: 12, minutes: 0, seconds: 0 }}
                  onChange={setBounded}
                />
              </FormField>
              <FormField label="Signed Offset (-6h to +6h)">
                <TimeSpanPicker
                  value={signed}
                  allowNegative
                  min={{ hours: 6, minutes: 0, seconds: 0, negative: true }}
                  max={{ hours: 6, minutes: 0, seconds: 0 }}
                  onChange={setSigned}
                />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="inline-picker"
            title="Inline Picker"
            description="Set inline to render the unit fields directly without a popup."
          >
            <TimeSpanPicker value={inlineSpan} inline showDays onChange={setInlineSpan} />
          </DemoSection>

          <DemoSection
            id="configuration-and-format"
            title="Precision, Steps, Confirmation & Custom Format"
            description="Configure fieldPrecision (up to milliseconds), per-unit steps, OK confirmation button, and custom format/parseInput."
          >
            <Row minColumnWidth={240} gap={16}>
              <FormField label="Days → Milliseconds + OK Button">
                <TimeSpanPicker
                  value={configured}
                  showDays
                  fieldPrecision="millisecond"
                  minutesStep={5}
                  millisecondsStep={50}
                  showConfirmationButton
                  onChange={setConfigured}
                />
              </FormField>
              <FormField label="Custom Format (e.g. 3h 45m)">
                <TimeSpanPicker
                  value={formatted}
                  showSeconds={false}
                  format={(v) => `${v.negative ? "-" : ""}${v.hours}h ${v.minutes}m`}
                  onChange={setFormatted}
                />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="sizes-and-states"
            title="Sizes & States"
            description="Supports xs, sm, md, and lg sizes along with disabled and readOnly states."
          >
            <Stack gap={12}>
              <Row minColumnWidth={160} gap={12}>
                <FormField label="Extra Small (xs)">
                  <TimeSpanPicker value={span} size="xs" onChange={setSpan} />
                </FormField>
                <FormField label="Small (sm)">
                  <TimeSpanPicker value={span} size="sm" onChange={setSpan} />
                </FormField>
                <FormField label="Medium (md)">
                  <TimeSpanPicker value={span} size="md" onChange={setSpan} />
                </FormField>
                <FormField label="Large (lg)">
                  <TimeSpanPicker value={span} size="lg" onChange={setSpan} />
                </FormField>
              </Row>
              <Row minColumnWidth={180} gap={12}>
                <FormField label="Disabled">
                  <TimeSpanPicker value={span} disabled onChange={setSpan} />
                </FormField>
                <FormField label="ReadOnly">
                  <TimeSpanPicker value={span} readOnly onChange={setSpan} />
                </FormField>
              </Row>
            </Stack>
          </DemoSection>

          <DemoSection
            id="keyboard-navigation"
            title="Keyboard Navigation"
            description="Open, navigate, and dismiss the duration picker with the keyboard."
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Key</TableHeaderCell>
                  <TableHeaderCell>Action</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {KEYBOARD_SHORTCUTS.map((s) => (
                  <TableRow key={s.key}>
                    <TableCell>
                      <code>{s.key}</code>
                    </TableCell>
                    <TableCell>{s.action}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </DemoSection>
        </Stack>
      </div>

      <aside className="dx-preview-toc">
        <Toc
          title="On this page"
          items={[
            { id: "basic-and-events", label: "Bind & Events" },
            { id: "min-max-and-sign", label: "Min/Max & Sign" },
            { id: "inline-picker", label: "Inline Picker" },
            { id: "configuration-and-format", label: "Config & Format" },
            { id: "sizes-and-states", label: "Sizes & States" },
            { id: "keyboard-navigation", label: "Keyboard" },
          ]}
        />
      </aside>
    </div>
  );
}
