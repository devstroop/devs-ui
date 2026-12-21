import { useState } from "react";
import {
  Breadcrumb,
  Pager,
  SelectBar,
  Stack,
  Switch,
  Text,
  type PagerDensity,
  type PagerHorizontalAlign,
} from "../../../src";

export function PagerPage({ onAction }: { onAction?: (msg: string) => void }) {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const [align, setAlign] = useState<PagerHorizontalAlign>("justify");
  const [density, setDensity] = useState<PagerDensity>("default");
  const [allowReload, setAllowReload] = useState(true);
  const [customFormat, setCustomFormat] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Pager", icon: "more_horiz" },
          ]}
        />
        <Text as="h1" variant="h2">
          Pager
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <Stack orientation="horizontal" gap={12} align="center" wrap>
          <Switch checked={allowReload} onChange={setAllowReload} label="Reload button" />
          <Switch checked={customFormat} onChange={setCustomFormat} label="Custom summary format" />
        </Stack>
        <Stack orientation="horizontal" gap={8} align="center" wrap>
          <SelectBar
            value={align}
            onChange={(v) => setAlign(v as PagerHorizontalAlign)}
            options={[
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "right", label: "Right" },
              { value: "justify", label: "Justify" },
            ]}
          />
          <SelectBar
            value={density}
            onChange={(v) => setDensity(v as PagerDensity)}
            options={[
              { value: "default", label: "Default" },
              { value: "compact", label: "Compact" },
            ]}
          />
        </Stack>
      </div>

      <Pager
        total={142}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        pageSizeOptions={[10, 25, 50]}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
        pageSizeText="Items per page"
        horizontalAlign={align}
        density={density}
        allowReload={allowReload}
        onReload={() => onAction?.(`Reloaded page ${page}`)}
        pagingSummaryFormat={
          customFormat ? "Page {0} of {1} ({2} total records)" : undefined
        }
      />
    </Stack>
  );
}
