import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  DataList,
  SelectBar,
  Stack,
  Switch,
  Text,
  type DataListPagerPosition,
} from "../../../src";

interface ServiceItem {
  id: string;
  name: string;
  region: string;
  version: string;
  healthy: boolean;
}

const ITEMS: ServiceItem[] = Array.from({ length: 12 }, (_, i) => ({
  id: `svc-${i + 1}`,
  name: `edge-worker-${String(i + 1).padStart(2, "0")}`,
  region: ["ap-south", "eu-west", "us-east", "ap-northeast"][i % 4],
  version: `v2.${i % 5}.${(i * 3) % 9}`,
  healthy: i % 5 !== 4,
}));

export function DataListPage() {
  const [wrapItems, setWrapItems] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);
  const [pagerPosition, setPagerPosition] = useState<DataListPagerPosition>("both");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "DataList", icon: "view_agenda" },
          ]}
        />
        <Text as="h1" variant="h2">
          DataList
        </Text>
      </Stack>

      <div className="dx-preview-toolbar">
        <Stack orientation="horizontal" gap={12} align="center" wrap>
          <Switch checked={wrapItems} onChange={setWrapItems} label="Responsive wrap" />
          <Switch checked={loading} onChange={setLoading} label="Loading" />
          <Switch checked={showEmpty} onChange={setShowEmpty} label="Empty state" />
        </Stack>
        <SelectBar
          value={pagerPosition}
          onChange={(v) => setPagerPosition(v as DataListPagerPosition)}
          options={[
            { value: "top", label: "Top pager" },
            { value: "bottom", label: "Bottom pager" },
            { value: "both", label: "Both" },
          ]}
        />
      </div>

      <DataList
        items={showEmpty ? [] : ITEMS}
        getItemKey={(item) => item.id}
        wrapItems={wrapItems}
        columns={wrapItems ? undefined : 2}
        minItemWidth={220}
        pageSize={6}
        pageSizeOptions={[4, 6, 12]}
        pagerPosition={pagerPosition}
        loading={loading}
        emptyTemplate={
          <Card>
            <Text as="p" variant="body1">
              No edge workers match the current filter.
            </Text>
          </Card>
        }
        renderItem={(item) => (
          <Card>
            <Stack gap={6}>
              <Stack orientation="horizontal" gap={8} align="center" justify="space-between">
                <Text as="span" variant="subtitle1">
                  {item.name}
                </Text>
                <Badge severity={item.healthy ? "success" : "warning"} shade="lighter" pill>
                  {item.healthy ? "healthy" : "degraded"}
                </Badge>
              </Stack>
              <Text as="span" variant="caption" muted>
                {item.region} · {item.version}
              </Text>
            </Stack>
          </Card>
        )}
      />
    </Stack>
  );
}
