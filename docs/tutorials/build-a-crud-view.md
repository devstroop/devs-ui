# Build a CRUD View

In this tutorial, you will build a complete team-member directory using `DataGrid`, `Drawer`, `TemplateForm`, `ConfirmDialog`, and `Notification`. By the end, you will have a working screen that lists records, searches and sorts them, creates and edits rows in a side drawer with validation, confirms deletions, and reports actions with toast notifications.

## Prerequisites

- A React 19 project with `@devstroop/devs-ui` installed (see [Quickstart](quickstart.md)).

## Step 1: Define the data model and initial state

Create a new file `src/TeamDirectory.tsx` and define the record type, role options, and initial rows.

```tsx
import { useState } from "react";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataGrid,
  Drawer,
  DropDown,
  EmailValidator,
  FormField,
  Notification,
  RequiredValidator,
  Stack,
  TemplateForm,
  Text,
  TextBox,
  type DataGridColumn,
  type NotificationItem,
} from "@devstroop/devs-ui";

interface Member {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Viewer";
  status: "Active" | "Invited";
}

const ROLE_OPTIONS = [
  { label: "Admin", value: "Admin" },
  { label: "Editor", value: "Editor" },
  { label: "Viewer", value: "Viewer" },
];

const INITIAL_MEMBERS: Member[] = [
  { id: "m-1", name: "Ada Lovelace", email: "ada@example.com", role: "Admin", status: "Active" },
  { id: "m-2", name: "Grace Hopper", email: "grace@example.com", role: "Editor", status: "Active" },
  { id: "m-3", name: "Alan Turing", email: "alan@example.com", role: "Viewer", status: "Invited" },
];
```

## Step 2: Configure `DataGrid` columns and row actions

Inside `TeamDirectory`, set up state for the table rows, the active drawer form, a pending delete target, and toast notifications. Define the `DataGridColumn<Member>[]` array with sorting and per-row edit/delete buttons.

```tsx
export function TeamDirectory() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [toasts, setToasts] = useState<NotificationItem[]>([]);

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Member["role"]>("Editor");

  const pushToast = (severity: NotificationItem["severity"], summary: string, detail: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, severity, summary, detail }]);
  };

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setEmail("");
    setRole("Editor");
    setDrawerOpen(true);
  };

  const openEdit = (member: Member) => {
    setEditingId(member.id);
    setName(member.name);
    setEmail(member.email);
    setRole(member.role);
    setDrawerOpen(true);
  };

  const columns: DataGridColumn<Member>[] = [
    {
      key: "name",
      header: "Name",
      sortable: true,
      sortValue: (row) => row.name,
      render: (row) => row.name,
    },
    {
      key: "email",
      header: "Email",
      sortable: true,
      sortValue: (row) => row.email,
      render: (row) => row.email,
    },
    {
      key: "role",
      header: "Role",
      sortable: true,
      sortValue: (row) => row.role,
      render: (row) => <Badge severity="base" shade="lighter" pill>{row.role}</Badge>,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (row) => row.status,
      render: (row) => (
        <Badge severity={row.status === "Active" ? "success" : "warning"} shade="lighter" pill>{row.status}</Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) => (
        <Stack orientation="horizontal" gap={8} justify="end">
          <Button size="sm" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <Button size="sm" variant="filled" severity="danger" onClick={() => setDeleteTarget(row)}>
            Delete
          </Button>
        </Stack>
      ),
    },
  ];
```

## Step 3: Handle form submission and deletion

Add handlers for saving a new or updated member (triggered only when `TemplateForm` validates all registered validators) and confirming deletion.

```tsx
  const handleSave = () => {
    if (editingId) {
      setMembers((prev) =>
        prev.map((m) => (m.id === editingId ? { ...m, name: name.trim(), email: email.trim(), role } : m)),
      );
      pushToast("success", "Member updated", `${name.trim()} was updated.`);
    } else {
      const next: Member = {
        id: `m-${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        role,
        status: "Invited",
      };
      setMembers((prev) => [next, ...prev]);
      pushToast("success", "Member invited", `${next.name} was added to the directory.`);
    }
    setDrawerOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    pushToast("warning", "Member removed", `${deleteTarget.name} was deleted.`);
    setDeleteTarget(null);
  };
```

## Step 4: Assemble the page, `Drawer`, `ConfirmDialog`, and `Notification`

Return the composed layout. `DataGrid` provides built-in search (`searchable`) and pagination (`paginated`), while `Drawer` hosts the validated `TemplateForm`.

```tsx
  return (
    <Stack gap={16}>
      <Stack orientation="horizontal" justify="space-between" align="center" gap={12} wrap>
        <Stack gap={4}>
          <Text as="h1" variant="h4">Team Directory</Text>
          <Text variant="body2" muted>Manage workspace members, roles, and invitations.</Text>
        </Stack>
        <Button variant="filled" severity="primary" onClick={openCreate}>
          Add member
        </Button>
      </Stack>

      <DataGrid
        rows={members}
        columns={columns}
        getRowKey={(row) => row.id}
        searchable
        paginated
        pageSize={5}
        striped
        emptyLabel="No team members match your search."
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? "Edit member" : "Add member"}
        side="right"
        width={420}
      >
        <TemplateForm onValidSubmit={handleSave}>
          <Stack gap={16}>
            <FormField label="Full name" htmlFor="member-name" required>
              <TextBox
                id="member-name"
                value={name}
                onChange={setName}
                placeholder="e.g. Margaret Hamilton"
              />
              <RequiredValidator value={name} text="Name is required." />
            </FormField>

            <FormField label="Email address" htmlFor="member-email" required>
              <TextBox
                id="member-email"
                value={email}
                onChange={setEmail}
                placeholder="name@example.com"
              />
              <RequiredValidator value={email} text="Email is required." />
              <EmailValidator value={email} text="Enter a valid email address." />
            </FormField>

            <FormField label="Role" htmlFor="member-role">
              <DropDown
                id="member-role"
                value={role}
                onChange={(val) => setRole(val as Member["role"])}
                options={ROLE_OPTIONS}
              />
            </FormField>

            <Stack orientation="horizontal" gap={8} justify="end">
              <Button type="button" onClick={() => setDrawerOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="filled" severity="primary">
                {editingId ? "Save changes" : "Send invite"}
              </Button>
            </Stack>
          </Stack>
        </TemplateForm>
      </Drawer>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Remove team member?"
        description={
          deleteTarget
            ? `This will remove ${deleteTarget.name} (${deleteTarget.email}) from the directory.`
            : ""
        }
        confirmLabel="Remove"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />

      <Notification
        items={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />
    </Stack>
  );
}
```

## What you built

- A searchable, sortable, paginated **`DataGrid`** with per-row actions and status **`Badge`** pills.
- A slide-over **`Drawer`** containing a **`TemplateForm`** with **`RequiredValidator`** and **`EmailValidator`** rules.
- A destructive **`ConfirmDialog`** guard before mutating state.
- Live feedback via **`Notification`** toasts.

## Next steps

- Add multi-rule query filtering to this table in [Data tables and filtering](../how-to/data-tables-and-filtering.md).
- Explore drag-and-drop workflows in [Build a Kanban board](build-a-kanban-board.md).
