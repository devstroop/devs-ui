import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tree, type TreeNode } from "./Tree.js";

const NODES: TreeNode[] = [
  {
    id: "root",
    label: "Root",
    icon: "folder",
    children: [
      { id: "c1", label: "Child One", icon: "description" },
      { id: "c2", label: "Child Two" },
    ],
  },
  {
    id: "other",
    label: "Other",
    children: [{ id: "o1", label: "Other Leaf" }],
  },
];

describe("Tree", () => {
  it("cascades checkboxes down to children and computes tri-state indeterminate parents", () => {
    const onChecked = vi.fn();
    render(
      <Tree
        nodes={NODES}
        defaultExpandedIds={["root"]}
        checkable
        allowCheckChildren
        allowCheckParents
        onCheckedIdsChange={onChecked}
        ariaLabel="Demo tree"
      />,
    );

    expect(screen.getByRole("tree", { name: "Demo tree" })).toBeInTheDocument();
    // Checking Root cascades to c1 and c2
    fireEvent.click(screen.getByRole("button", { name: "Select Root" }));
    expect(onChecked).toHaveBeenLastCalledWith(expect.arrayContaining(["root", "c1", "c2"]));

    // Unchecking c1 makes Root indeterminate
    fireEvent.click(screen.getByRole("button", { name: "Select Child One" }));
    const rootTreeItem = screen.getByText("Root").closest('[role="treeitem"]');
    expect(rootTreeItem).toHaveAttribute("aria-checked", "mixed");
  });

  it("supports singleExpand, searchable filtering, onCollapse, and onNodeContextMenu", () => {
    const onCollapse = vi.fn();
    const onCtx = vi.fn();
    render(
      <Tree
        nodes={NODES}
        singleExpand
        searchable
        onCollapse={onCollapse}
        onNodeContextMenu={onCtx}
      />,
    );

    const expandBtns = screen.getAllByRole("button", { name: "Expand" });
    fireEvent.click(expandBtns[0]);
    expect(screen.getByText("Child One")).toBeInTheDocument();

    // Expanding sibling collapses Root under singleExpand
    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    expect(screen.getByText("Other Leaf")).toBeInTheDocument();
    expect(screen.queryByText("Child One")).not.toBeInTheDocument();

    // Context menu
    fireEvent.contextMenu(screen.getByText("Other Leaf"));
    expect(onCtx).toHaveBeenCalledTimes(1);

    // Filtering auto-expands matching branch
    fireEvent.change(screen.getByLabelText("Filter tree…"), { target: { value: "Child Two" } });
    expect(screen.getByText("Child Two")).toBeInTheDocument();
  });
});
