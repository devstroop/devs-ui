import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  DatePicker,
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
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to the DatePicker input or trigger button." },
  { key: "Alt + ArrowDown", action: "Open the calendar popup." },
  { key: "Arrow keys", action: "Move focus across days in the open calendar grid." },
  { key: "Home / End", action: "Jump to the first or last day of the current week." },
  { key: "PageUp / PageDown", action: "Move to the previous or next month (hold Shift for year)." },
  { key: "Enter / Space", action: "Select the focused day, month, or year." },
  { key: "Esc", action: "Close the popup and restore focus to the input." },
];

export function DatePickerPage() {
  const [date, setDate] = useState("2026-12-19");
  const [immediateDate, setImmediateDate] = useState("2026-12-19");
  const [dateTime24, setDateTime24] = useState("2026-12-19T14:30:00");
  const [dateTime12, setDateTime12] = useState("2026-12-19T14:30");
  const [timeOnly, setTimeOnly] = useState("09:15");
  const [minMaxDate, setMinMaxDate] = useState("2026-12-12");
  const [specialDate, setSpecialDate] = useState("2026-12-10");
  const [dropDownDate, setDropDownDate] = useState("2026-12-19");
  const [inlineDate, setInlineDate] = useState("2026-12-19");
  const [multiDates, setMultiDates] = useState<string[]>([
    "2026-12-08",
    "2026-12-15",
    "2026-12-22",
  ]);
  const [yearMonth, setYearMonth] = useState("2026-12");
  const [footerDate, setFooterDate] = useState("2026-12-19");
  const [parsedDate, setParsedDate] = useState("2026-12-19");
  const [noBtnDate, setNoBtnDate] = useState("2026-12-19");
  const [noInputDate, setNoInputDate] = useState("2026-12-19");
  const [events, setEvents] = useState<string[]>([]);

  const logEvent = (msg: string) => setEvents((prev) => [msg, ...prev].slice(0, 5));

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={20}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "DatePicker", icon: "calendar_today" },
              ]}
            />
            <Text as="h1" variant="h2">
              DatePicker
            </Text>
            <Text muted>
              Date and time picker with drill-down or dropdown navigation, time selection, inline
              calendar, multiple dates, year/month mode, min/max &amp; special dates, and custom
              parsing.
            </Text>
          </Stack>

          <DemoSection
            id="basic-and-immediate"
            title="Basic, Clearable & Immediate"
            description="Standard date selection with AllowClear, plus Immediate mode that commits valid typed dates as you type."
          >
            <Stack gap={12}>
              <Row minColumnWidth={240} gap={16}>
                <FormField label="Date (allowClear)">
                  <DatePicker
                    value={date}
                    allowClear
                    onChange={(v) => {
                      setDate(v);
                      logEvent(`Changed date -> ${v || "(empty)"}`);
                    }}
                  />
                </FormField>
                <FormField label="Immediate Typing">
                  <DatePicker
                    value={immediateDate}
                    immediate
                    onChange={(v) => {
                      setImmediateDate(v);
                      logEvent(`Immediate -> ${v || "(empty)"}`);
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
            id="time-selection"
            title="With Time, 12-Hour Format & Time Only"
            description="Enable showTime for date + time selection with custom step increments, 12h/24h formats, or timeOnly to omit the calendar."
          >
            <Row minColumnWidth={220} gap={16}>
              <FormField label="24h with Seconds">
                <DatePicker
                  value={dateTime24}
                  showTime
                  showSeconds
                  hoursStep={1}
                  minutesStep={5}
                  secondsStep={10}
                  onChange={setDateTime24}
                />
              </FormField>
              <FormField label="12h Format (AM/PM)">
                <DatePicker
                  value={dateTime12}
                  showTime
                  hourFormat="12"
                  minutesStep={15}
                  onChange={setDateTime12}
                />
              </FormField>
              <FormField label="Time Only">
                <DatePicker value={timeOnly} timeOnly minutesStep={5} onChange={setTimeOnly} />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="constraints-and-special"
            title="Min/Max, Disabled & Special Dates"
            description="Restrict selectable dates via min, max, disabledDates, or per-day dateRender metadata."
          >
            <Row minColumnWidth={240} gap={16}>
              <FormField label="Min / Max (Dec 5 – Dec 20)">
                <DatePicker
                  value={minMaxDate}
                  min="2026-12-05"
                  max="2026-12-20"
                  disabledDates={["2026-12-14", "2026-12-15"]}
                  onChange={setMinMaxDate}
                />
              </FormField>
              <FormField label="Special Dates & Week Numbers">
                <DatePicker
                  value={specialDate}
                  showCalendarWeek
                  dateRender={(iso) => {
                    if (iso === "2026-12-25") {
                      return {
                        title: "Holiday",
                        style: { fontWeight: 700, textDecoration: "underline" },
                      };
                    }
                    if (iso.endsWith("-01") || iso.endsWith("-15")) {
                      return { disabled: true, title: "Blocked billing date" };
                    }
                  }}
                  onChange={setSpecialDate}
                />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="navigation-and-views"
            title="Navigation Mode, Year/Month & Custom Footer"
            description="Switch between drill-down and month/year dropdown headers, pick only a year/month (showDays=false), or add footer quick actions."
          >
            <Row minColumnWidth={220} gap={16}>
              <FormField label="DropDown Navigation">
                <DatePicker
                  value={dropDownDate}
                  navigationMode="dropDown"
                  yearRange="2020:2035"
                  onChange={setDropDownDate}
                />
              </FormField>
              <FormField label="Year / Month Only">
                <DatePicker value={yearMonth} showDays={false} onChange={setYearMonth} />
              </FormField>
              <FormField label="Custom Footer">
                <DatePicker
                  value={footerDate}
                  onChange={setFooterDate}
                  footerTemplate={({ selectToday, clear }) => (
                    <>
                      <Button size="xs" variant="text" onClick={selectToday}>
                        Today
                      </Button>
                      <Button size="xs" variant="text" severity="secondary" onClick={clear}>
                        Clear
                      </Button>
                    </>
                  )}
                />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="inline-and-multiple"
            title="Inline Calendar & Multiple Selection"
            description="Render an always-visible calendar with inline, or pick multiple dates with multiple."
          >
            <Row minColumnWidth={280} gap={20}>
              <Stack gap={8}>
                <Text variant="overline" muted>
                  Inline Calendar ({inlineDate || "none"})
                </Text>
                <DatePicker value={inlineDate} inline showCalendarWeek onChange={setInlineDate} />
              </Stack>
              <Stack gap={8}>
                <Text variant="overline" muted>
                  Multiple Dates
                </Text>
                <DatePicker
                  multiple
                  value={multiDates}
                  allowClear
                  onChange={setMultiDates}
                />
                <Stack orientation="horizontal" gap={6} wrap>
                  {multiDates.map((d) => (
                    <Badge key={d} severity="primary" shade="lighter">
                      {d}
                    </Badge>
                  ))}
                </Stack>
              </Stack>
            </Row>
          </DemoSection>

          <DemoSection
            id="input-variants-and-parsing"
            title="Input Variants & Custom Parsing"
            description="Hide the button (showButton=false), hide the input (showInput=false), or supply custom dateFormat and parseInput (e.g. type 30122026)."
          >
            <Row minColumnWidth={200} gap={16}>
              <FormField label="No Button (click input)">
                <DatePicker value={noBtnDate} showButton={false} onChange={setNoBtnDate} />
              </FormField>
              <FormField label="Button Only">
                <Stack orientation="horizontal" gap={8} align="center">
                  <DatePicker value={noInputDate} showInput={false} onChange={setNoInputDate} />
                  <Text variant="caption" muted>
                    {noInputDate}
                  </Text>
                </Stack>
              </FormField>
              <FormField label="Custom Format & Parse (DDMMYYYY)">
                <DatePicker
                  value={parsedDate}
                  dateFormat={(iso) => {
                    const [y, m, d] = iso.split("-");
                    return y && m && d ? `${d}/${m}/${y}` : iso;
                  }}
                  parseInput={(raw) => {
                    const clean = raw.replace(/\D/g, "");
                    if (clean.length === 8) {
                      return `${clean.slice(4, 8)}-${clean.slice(2, 4)}-${clean.slice(0, 2)}`;
                    }
                    return null;
                  }}
                  onChange={setParsedDate}
                />
              </FormField>
            </Row>
          </DemoSection>

          <DemoSection
            id="sizes-and-states"
            title="Sizes & States"
            description="Available in xs, sm, md (default), and lg sizes, plus disabled, readOnly, and invalid states."
          >
            <Stack gap={12}>
              <Row minColumnWidth={160} gap={12}>
                <FormField label="Extra Small (xs)">
                  <DatePicker value={date} size="xs" onChange={setDate} />
                </FormField>
                <FormField label="Small (sm)">
                  <DatePicker value={date} size="sm" onChange={setDate} />
                </FormField>
                <FormField label="Medium (md)">
                  <DatePicker value={date} size="md" onChange={setDate} />
                </FormField>
                <FormField label="Large (lg)">
                  <DatePicker value={date} size="lg" onChange={setDate} />
                </FormField>
              </Row>
              <Row minColumnWidth={180} gap={12}>
                <FormField label="Disabled">
                  <DatePicker value={date} disabled onChange={setDate} />
                </FormField>
                <FormField label="ReadOnly">
                  <DatePicker value={date} readOnly onChange={setDate} />
                </FormField>
                <FormField label="Invalid">
                  <DatePicker value="" invalid placeholder="Required date" onChange={() => {}} />
                </FormField>
              </Row>
            </Stack>
          </DemoSection>

          <DemoSection
            id="keyboard-navigation"
            title="Keyboard Navigation"
            description="Full keyboard support across the input field and calendar grid."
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
            { id: "basic-and-immediate", label: "Basic & Immediate" },
            { id: "time-selection", label: "Time Selection" },
            { id: "constraints-and-special", label: "Min/Max & Special" },
            { id: "navigation-and-views", label: "Navigation & Views" },
            { id: "inline-and-multiple", label: "Inline & Multiple" },
            { id: "input-variants-and-parsing", label: "Variants & Parsing" },
            { id: "sizes-and-states", label: "Sizes & States" },
            { id: "keyboard-navigation", label: "Keyboard" },
          ]}
        />
      </aside>
    </div>
  );
}
