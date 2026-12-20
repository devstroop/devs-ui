import { useState } from "react";
import { Breadcrumb, DropDownDataGrid, FormField, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DropDownDataGridPage() {
  const [gridKey, setGridKey] = useState<string | null>("pop-1");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "DropDownDataGrid", icon: "table_view" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          DropDownDataGrid
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Edge PoP">
          <DropDownDataGrid
            rows={[
              { id: "pop-1", name: "edge-alpha", region: "ap-south" },
              { id: "pop-2", name: "edge-beta", region: "eu-west" },
              { id: "pop-3", name: "edge-gamma", region: "us-east" },
            ]}
            getRowKey={(r) => r.id}
            getRowLabel={(r) => `${r.name} (${r.region})`}
            value={gridKey}
            onChange={(k) => setGridKey(k)}
            columns={[
              { key: "name", header: "PoP", render: (r) => r.name },
              { key: "region", header: "Region", render: (r) => r.region },
            ]}
          />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
