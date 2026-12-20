import { useState } from "react";
import { Breadcrumb, RangeNavigator, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const THROUGHPUT = [42, 48, 55, 51, 64, 72, 68, 81, 89, 84, 93, 98];

export function RangeNavigatorPage() {
  const [range, setRange] = useState<[number, number]>([2, 9]);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "RangeNavigator", icon: "linear_scale" },
          ]}
        />
        <Text as="h1" variant="h2">
          RangeNavigator
        </Text>
      </Stack>

      <DemoSection title="Interactive Window Selection">
        <Stack gap={12}>
          <RangeNavigator
            values={THROUGHPUT}
            categories={MONTHS}
            range={range}
            onRangeChange={setRange}
          />
          <Text variant="caption" muted>
            Selected window: {MONTHS[range[0]]} – {MONTHS[range[1]]} ({range[1] - range[0] + 1}{" "}
            months)
          </Text>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
