import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  PickList,
  SelectBar,
  Stack,
  Switch,
  Text,
  type ListBoxOption,
  type PickListOrientation,
} from "../../../src";

const INITIAL_SOURCE: ListBoxOption<string>[] = [
  { value: "dns", label: "DNS Edge Routing" },
  { value: "waf", label: "WAF Ruleset" },
  { value: "tls", label: "Mutual TLS" },
  { value: "rate", label: "Rate Limiter" },
  { value: "cache", label: "Tiered Cache" },
  { value: "logs", label: "Real-Time Logpush" },
];

const INITIAL_TARGET: ListBoxOption<string>[] = [
  { value: "health", label: "Health Checks" },
];

export function PickListPage({ onAction }: { onAction?: (msg: string) => void }) {
  const [source, setSource] = useState(INITIAL_SOURCE);
  const [target, setTarget] = useState(INITIAL_TARGET);
  const [orientation, setOrientation] = useState<PickListOrientation>("horizontal");
  const [allowReorder, setAllowReorder] = useState(true);
  const [allowSelectAll, setAllowSelectAll] = useState(true);
  const [multiple, setMultiple] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "PickList", icon: "swap_horiz" },
          ]}
        />
        <Text as="h1" variant="h2">
          PickList
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <Stack orientation="horizontal" gap={12} align="center" wrap>
          <Switch checked={multiple} onChange={setMultiple} label="Multiple" />
          <Switch checked={allowSelectAll} onChange={setAllowSelectAll} label="Select all" />
          <Switch checked={allowReorder} onChange={setAllowReorder} label="Reorder" />
        </Stack>
        <SelectBar
          value={orientation}
          onChange={(v) => setOrientation(v as PickListOrientation)}
          options={[
            { value: "horizontal", label: "Horizontal" },
            { value: "vertical", label: "Vertical" },
          ]}
        />
      </div>

      <PickList
        source={source}
        target={target}
        sourceHeader="Available Modules"
        targetHeader="Enabled Pipeline"
        searchable
        multiple={multiple}
        allowSelectAll={allowSelectAll}
        allowReorder={allowReorder}
        moveFilteredItemsOnlyOnMoveAll
        orientation={orientation}
        sourceEmptyTemplate={<Text as="span" variant="caption" muted>All modules enabled</Text>}
        targetEmptyTemplate={<Text as="span" variant="caption" muted>No modules enabled</Text>}
        sourceTemplate={(opt) => (
          <Stack orientation="horizontal" gap={8} align="center" justify="space-between">
            <span>{opt.label}</span>
            <Badge severity="secondary" shade="lighter" pill>{opt.value}</Badge>
          </Stack>
        )}
        targetTemplate={(opt) => (
          <Stack orientation="horizontal" gap={8} align="center" justify="space-between">
            <span>{opt.label}</span>
            <Badge severity="success" shade="lighter" pill>active</Badge>
          </Stack>
        )}
        onMove={(ev) => onAction?.(`Moved ${ev.items.length} item(s) (${ev.direction})`)}
        onChange={(nextSource, nextTarget) => {
          setSource(nextSource);
          setTarget(nextTarget);
        }}
      />
    </Stack>
  );
}
