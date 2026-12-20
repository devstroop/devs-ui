import { useState } from "react";
import {
  Breadcrumb,
  DatePicker,
  DateRangePicker,
  FormField,
  Row,
  Stack,
  Text,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DatePickerPage() {
  const [date, setDate] = useState("2026-12-19");
  const [range, setRange] = useState({ start: "2026-12-01", end: "2026-12-19" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "DatePicker", icon: "calendar_today" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          DatePicker
        </Text>
      </Stack>
      <DemoSection>
        <Row minColumnWidth={240} gap={16}>
          <FormField label="DatePicker">
            <DatePicker value={date} onChange={setDate} />
          </FormField>
          <FormField label="DateRangePicker">
            <DateRangePicker value={range} onChange={setRange} />
          </FormField>
        </Row>
      </DemoSection>
    </Stack>
  );
}
