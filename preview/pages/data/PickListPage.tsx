import { useState } from "react";
import { Breadcrumb, PickList, Stack, Text, type ListBoxOption } from "../../../src";

export function PickListPage({ onAction }: { onAction: (msg: string) => void }) {
  const [pickSource, setPickSource] = useState<ListBoxOption[]>([
    { value: "us-west", label: "us-west" },
    { value: "sa-east", label: "sa-east" },
  ]);
  const [pickTarget, setPickTarget] = useState<ListBoxOption[]>([
    { value: "ap-south", label: "ap-south" },
    { value: "eu-west", label: "eu-west" },
  ]);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "PickList", icon: "compare_arrows" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          PickList
        </Text>
      </Stack>
          <PickList
        searchable
        source={pickSource}
        target={pickTarget}
        onChange={(s, t) => {
          setPickSource(s);
          setPickTarget(t);
          onAction(`PickList: ${t.length} selected`);
        }}
      />
    </Stack>
  );
}
