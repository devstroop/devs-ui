import { useState } from "react";
import { Breadcrumb, Chart, CheckBox, RangeNavigator, Stack, Text } from "../../../src";

const CATS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PRIMARY = [120, 150, 138, 190, 220, 205, 240, 265, 230, 280, 310, 295];
const SECONDARY = [80, 95, 110, 125, 140, 155, 160, 175, 168, 190, 210, 205];

export function RangeNavigatorPage() {
  const [range, setRange] = useState<[number, number]>([2, 8]);
  const [compact, setCompact] = useState(false);
  const [showSliders, setShowSliders] = useState(true);
  const [multiSeries, setMultiSeries] = useState(true);

  const slicedCats = CATS.slice(range[0], range[1] + 1);
  const slicedPrimary = PRIMARY.slice(range[0], range[1] + 1);
  const slicedSecondary = SECONDARY.slice(range[0], range[1] + 1);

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

      <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <CheckBox checked={compact} onChange={setCompact} label="Compact" />
        <CheckBox checked={showSliders} onChange={setShowSliders} label="Show sliders" />
        <CheckBox checked={multiSeries} onChange={setMultiSeries} label="Multi-series" />
      </div>

      <div className="dx-preview-stage">
        <Stack gap={16}>
          <Chart
            type="area"
            curve="smooth"
            height={200}
            categories={slicedCats}
            series={[
              { name: "Requests", data: slicedPrimary },
              ...(multiSeries ? [{ name: "Cached", data: slicedSecondary }] : []),
            ]}
          />
          <RangeNavigator
            values={PRIMARY}
            series={
              multiSeries
                ? [
                    { name: "Requests", values: PRIMARY },
                    { name: "Cached", values: SECONDARY },
                  ]
                : undefined
            }
            categories={CATS}
            range={range}
            compact={compact}
            showSliders={showSliders}
            onRangeChange={setRange}
          />
        </Stack>
      </div>
    </Stack>
  );
}
