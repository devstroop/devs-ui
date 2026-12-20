import { useState } from "react";
import { Breadcrumb, Stack, Text, Tree } from "../../../src";

export function TreePage({ onAction }: { onAction: (msg: string) => void }) {
  const [treeSel, setTreeSel] = useState("pop-1");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "Tree", icon: "account_tree" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Tree
        </Text>
      </Stack>
          <Tree
        selectedId={treeSel}
        defaultExpandedIds={["cluster"]}
        onSelect={(n) => {
          setTreeSel(n.id);
          onAction(`Tree: ${n.label}`);
        }}
        nodes={[
          {
            id: "cluster",
            label: "devstroop-prod",
            children: [
              { id: "pop-1", label: "edge-alpha (ap-south)" },
              { id: "pop-2", label: "edge-beta (eu-west)" },
              { id: "pop-3", label: "edge-gamma (us-east)" },
            ],
          },
        ]}
      />
    </Stack>
  );
}
