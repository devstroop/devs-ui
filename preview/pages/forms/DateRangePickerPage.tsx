import { useState } from "react";
import {
  Breadcrumb,
  DateRangePicker,
  FormField,
  Row,
  SelectBar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type DatePickerNavigationMode,
  type DateRangeValue,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to the DateRangePicker input or trigger." },
  { key: "Alt + ArrowDown", action: "Open the multi-month calendar popup." },
  { key: "Arrow keys", action: "Move focus across days in the calendar." },
  { key: "Home / End", action: "Jump to the first or last day of the week." },
  { key: "PageUp / PageDown", action: "Move by one month (hold Shift for one year)." },
  { key: "Enter / Space", action: "Select start date, then end date (closes popup on completion)." },
  { key: "Esc", action: "Close the popup and restore focus to the input." },
];

export function DateRangePickerPage() {
  const [range, setRange] = useState<DateRangeValue>({
    start: "2026-12-05",
    end: "2026-12-19",
  });
  const [constrainedRange, setConstrainedRange] = useState<DateRangeValue>({
    start: "2026-12-08",
    end: "2026-12-16",
  });
  const [navMode, setNavMode] = useState<DatePickerNavigationMode>("drillDown");
  const [months, setMonths] = useState<number>(2);
  const [navRange, setNavRange] = useState<DateRangeValue>({
    start: "2026-12-10",
    end: "2027-01-05",
  });
  const [inlineRange, setInlineRange] = useState<DateRangeValue>({
    start: "2026-12-12",
    end: "2026-12-26",
  });

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={20}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "DateRangePicker", icon: "date_range" },
              ]}
            />
            <Text as="h1" variant="h2">
              DateRangePicker
            </Text>
            <Text muted>
              Single-input date range selector with a multi-month calendar popup, live hover range
              preview, drill-down navigation, constraints, and inline mode.
            </Text>
          </Stack>

          <DemoSection
            id="basic-range"
            title="Get & Set Date Range"
            description="First click picks the start date, hovering previews the range, and the second click completes it. Clicking a date before the pending start restarts selection."
          >
            <Stack gap={10}>
              <Row minColumnWidth={260} gap={16}>
                <FormField label="Date Range (2 months, allowClear)">
                  <DateRangePicker value={range} allowClear onChange={setRange} />
                </FormField>
                <FormField label="Custom Separator & Format">
                  <DateRangePicker
                    value={range}
                    separator=" → "
                    dateFormat={(iso) => {
                      const [y, m, d] = iso.split("-");
                      return y && m && d ? `${d}/${m}/${y}` : iso;
                    }}
                    onChange={setRange}
                  />
                </FormField>
              </Row>
              <Text variant="caption" muted>
                Selected: <code>{range.start || "—"}</code> to <code>{range.end || "—"}</code>
              </Text>
            </Stack>
          </DemoSection>

          <DemoSection
            id="min-max-dates"
            title="Min, Max & Disabled Dates"
            description="Restrict range selection with min, max, and disabledDates."
          >
            <Row minColumnWidth={260} gap={16}>
              <FormField label="Dec 1 – Dec 31 (Dec 13–14 blocked)">
                <DateRangePicker
                  value={constrainedRange}
                  min="2026-12-01"
                  max="2026-12-31"
                  disabledDates={["2026-12-13", "2026-12-14"]}
                  onChange={setConstrainedRange}
                />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="navigation-and-months"
            title="DisplayMonths & Navigation Mode"
            description="Switch between 1, 2, or 3 side-by-side months and toggle drill-down vs prev/next navigation."
          >
            <Stack gap={12}>
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <SelectBar
                  size="sm"
                  value={months}
                  onChange={setMonths}
                  options={[
                    { value: 1, label: "1 Month" },
                    { value: 2, label: "2 Months" },
                    { value: 3, label: "3 Months" },
                  ]}
                />
                <SelectBar<DatePickerNavigationMode>
                  size="sm"
                  value={navMode}
                  onChange={setNavMode}
                  options={[
                    { value: "drillDown", label: "DrillDown" },
                    { value: "dropDown", label: "Prev / Next Only" },
                  ]}
                />
              </Stack>
              <Row minColumnWidth={260} gap={16}>
                <FormField label="Configured Range Picker">
                  <DateRangePicker
                    value={navRange}
                    displayMonths={months}
                    navigationMode={navMode}
                    onChange={setNavRange}
                  />
                </FormField>
              </Row>
            </Stack>
          </DemoSection>

          <DemoSection
            id="inline-calendar"
            title="Inline DateRangePicker"
            description="Render the side-by-side range calendar inline without a popup input."
          >
            <Stack gap={10}>
              <DateRangePicker
                value={inlineRange}
                inline
                displayMonths={2}
                onChange={setInlineRange}
              />
              <Text variant="caption" muted>
                Inline range: <code>{inlineRange.start || "—"}</code> to{" "}
                <code>{inlineRange.end || "—"}</code>
              </Text>
            </Stack>
          </DemoSection>

          <DemoSection
            id="sizes-and-states"
            title="Sizes & States"
            description="Supports xs, sm, md, and lg input sizes plus disabled and readOnly states."
          >
            <Row minColumnWidth={180} gap={12}>
              <FormField label="Small (sm)">
                <DateRangePicker value={range} size="sm" onChange={setRange} />
              </FormField>
              <FormField label="Medium (md)">
                <DateRangePicker value={range} size="md" onChange={setRange} />
              </FormField>
              <FormField label="Large (lg)">
                <DateRangePicker value={range} size="lg" onChange={setRange} />
              </FormField>
              <FormField label="Disabled">
                <DateRangePicker value={range} disabled onChange={setRange} />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="keyboard-navigation"
            title="Keyboard Navigation"
            description="Navigate days and select range boundaries using the keyboard."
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

      <aside className="ui-preview-toc">
        <Toc
          title="On this page"
          items={[
            { id: "basic-range", label: "Get & Set Range" },
            { id: "min-max-dates", label: "Min/Max & Disabled" },
            { id: "navigation-and-months", label: "Months & Navigation" },
            { id: "inline-calendar", label: "Inline Calendar" },
            { id: "sizes-and-states", label: "Sizes & States" },
            { id: "keyboard-navigation", label: "Keyboard" },
          ]}
        />
      </aside>
    </div>
  );
}
