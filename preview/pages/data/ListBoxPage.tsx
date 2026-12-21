import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  ListBox,
  SelectBar,
  Stack,
  Switch,
  Text,
  type ListBoxOption,
  type ListBoxSize,
} from "../../../src";

const REGIONS: ListBoxOption<string>[] = [
  { value: "ap-south", label: "Mumbai (ap-south)" },
  { value: "ap-northeast", label: "Tokyo (ap-northeast)" },
  { value: "ap-southeast", label: "Singapore (ap-southeast)" },
  { value: "eu-west", label: "Dublin (eu-west)" },
  { value: "eu-central", label: "Frankfurt (eu-central)" },
  { value: "us-east", label: "Virginia (us-east)" },
  { value: "us-west", label: "Oregon (us-west)" },
];

export function ListBoxPage({ onAction }: { onAction?: (msg: string) => void }) {
  const [singleVal, setSingleVal] = useState<string | null>("ap-south");
  const [multiVal, setMultiVal] = useState<string[]>(["ap-south", "eu-central"]);
  const [readOnly, setReadOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [size, setSize] = useState<ListBoxSize>("md");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "ListBox", icon: "list_alt" },
          ]}
        />
        <Text as="h1" variant="h2">
          ListBox
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <Stack orientation="horizontal" gap={12} align="center" wrap>
          <Switch checked={readOnly} onChange={setReadOnly} label="Read-only" />
          <Switch checked={isLoading} onChange={setIsLoading} label="Loading" />
        </Stack>
        <SelectBar
          value={size}
          onChange={(v) => setSize(v as ListBoxSize)}
          options={[
            { value: "sm", label: "Small" },
            { value: "md", label: "Medium" },
            { value: "lg", label: "Large" },
          ]}
        />
      </div>

      <Stack orientation="horizontal" gap={16} wrap>
        <Stack gap={8} style={{ flex: 1, minWidth: 260 }}>
          <Text as="h3" variant="h5">
            Single Select
          </Text>
          <ListBox
            options={REGIONS}
            value={singleVal}
            searchable
            readOnly={readOnly}
            isLoading={isLoading}
            size={size}
            emptyText="No matching regions"
            onChange={(v) => {
              setSingleVal(v as string | null);
              if (v) onAction?.(`Selected region ${v}`);
            }}
          />
          <Text as="span" variant="caption" muted>
            Selected: {singleVal ?? "None"}
          </Text>
        </Stack>

        <Stack gap={8} style={{ flex: 1, minWidth: 260 }}>
          <Text as="h3" variant="h5">
            Multi-Select with Select All & Custom Template
          </Text>
          <ListBox
            options={REGIONS}
            value={multiVal}
            multiple
            selectAll
            searchable
            readOnly={readOnly}
            isLoading={isLoading}
            size={size}
            renderOption={(opt, sel) => (
              <Stack orientation="horizontal" gap={8} align="center" justify="space-between">
                <span>{opt.label}</span>
                {sel ? <Badge severity="primary" shade="lighter" pill>active</Badge> : null}
              </Stack>
            )}
            onChange={(v) => setMultiVal(Array.isArray(v) ? v : [])}
          />
          <Text as="span" variant="caption" muted>
            Selected ({multiVal.length}): {multiVal.join(", ") || "None"}
          </Text>
        </Stack>
      </Stack>
    </Stack>
  );
}
