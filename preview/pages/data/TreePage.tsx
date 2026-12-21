import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  Stack,
  Switch,
  Text,
  Tree,
  type TreeNode,
} from "../../../src";

const INITIAL_TREE: TreeNode[] = [
  {
    id: "infra",
    label: "Infrastructure",
    icon: "cloud",
    children: [
      {
        id: "ap",
        label: "ap-south",
        icon: "dns",
        children: [
          { id: "ap-1", label: "edge-mumbai-01", icon: "memory" },
          { id: "ap-2", label: "edge-mumbai-02", icon: "memory" },
        ],
      },
      {
        id: "eu",
        label: "eu-west",
        icon: "dns",
        children: [
          { id: "eu-1", label: "edge-frankfurt-01", icon: "memory" },
          { id: "eu-2", label: "edge-dublin-01", icon: "memory" },
        ],
      },
    ],
  },
  {
    id: "lazy-cluster",
    label: "us-east (lazy load)",
    icon: "folder",
    hasChildren: true,
  },
];

export function TreePage({ onAction }: { onAction?: (msg: string) => void }) {
  const [nodes, setNodes] = useState<TreeNode[]>(INITIAL_TREE);
  const [selectedId, setSelectedId] = useState<string>("ap-1");
  const [checkedIds, setCheckedIds] = useState<string[]>(["ap-1"]);
  const [singleExpand, setSingleExpand] = useState(false);
  const [cascade, setCascade] = useState(true);
  const [lastEvent, setLastEvent] = useState("Click, check, filter, drag, or right-click any node.");

  const handleLazyExpand = async (node: TreeNode) => {
    if (node.id === "lazy-cluster" && (!node.children || node.children.length === 0)) {
      await new Promise((r) => setTimeout(r, 350));
      setNodes((prev) =>
        prev.map((n) =>
          n.id === "lazy-cluster"
            ? {
                ...n,
                children: [
                  { id: "us-1", label: "edge-virginia-01", icon: "memory" },
                  { id: "us-2", label: "edge-ohio-01", icon: "memory" },
                ],
              }
            : n,
        ),
      );
      setLastEvent("Loaded children for us-east");
    }
  };

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Tree", icon: "account_tree" },
          ]}
        />
        <Text as="h1" variant="h2">
          Tree
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <Stack orientation="horizontal" gap={16} align="center" wrap>
          <Switch checked={cascade} onChange={setCascade} label="Tri-state cascade check" />
          <Switch checked={singleExpand} onChange={setSingleExpand} label="Single expand" />
        </Stack>
        <Badge severity="info" shade="lighter" pill>
          Checked: {checkedIds.length}
        </Badge>
      </div>

      <Tree
        nodes={nodes}
        selectedId={selectedId}
        defaultExpandedIds={["infra", "ap"]}
        searchable
        checkable
        checkedIds={checkedIds}
        onCheckedIdsChange={setCheckedIds}
        allowCheckChildren={cascade}
        allowCheckParents={cascade}
        singleExpand={singleExpand}
        draggable
        ariaLabel="Infrastructure topology"
        onExpand={handleLazyExpand}
        onCollapse={(n) => setLastEvent(`Collapsed ${n.label}`)}
        onSelect={(n) => {
          setSelectedId(n.id);
          setLastEvent(`Selected ${n.label}`);
          onAction?.(`Selected ${n.label}`);
        }}
        onNodeContextMenu={(n, e) => {
          e.preventDefault();
          setLastEvent(`Context menu on ${n.label}`);
          onAction?.(`Context menu on ${n.label}`);
        }}
        onDrop={(dragged, target, pos) => {
          setLastEvent(`Dropped "${dragged.label}" ${pos} "${target.label}"`);
          onAction?.(`Dropped ${dragged.label} ${pos} ${target.label}`);
        }}
      />

      <Card>
        <Text as="p" variant="caption" muted>
          {lastEvent}
        </Text>
      </Card>
    </Stack>
  );
}
