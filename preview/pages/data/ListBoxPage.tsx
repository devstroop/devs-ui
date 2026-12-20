import { useState } from "react";
import { Breadcrumb, ListBox, Stack, Text } from "../../../src";

export function ListBoxPage({ onAction }: { onAction: (msg: string) => void }) {
  const [listVal, setListVal] = useState<string | string[] | null>("ap-south");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "ListBox", icon: "format_list_bulleted" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ListBox
        </Text>
      </Stack>
          <ListBox
        searchable
        options={[
          { value: "ap-south", label: "ap-south (Mumbai)" },
          { value: "eu-west", label: "eu-west (Frankfurt)" },
          { value: "us-east", label: "us-east (Virginia)" },
          { value: "ap-northeast", label: "ap-northeast (Tokyo)" },
        ]}
        value={listVal}
        onChange={(v) => {
          setListVal(v);
          onAction(`ListBox: ${String(v)}`);
        }}
      />
    </Stack>
  );
}
