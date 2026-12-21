import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  FormField,
  Lookup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

interface Customer {
  id: string;
  name: string;
  region: string;
  tier: string;
}

const CUSTOMERS: Customer[] = [
  { id: "c1", name: "Acme Cloud Systems", region: "us-east", tier: "Enterprise" },
  { id: "c2", name: "Northstar Logistics", region: "eu-central", tier: "Business" },
  { id: "c3", name: "Indus FinTech", region: "ap-south", tier: "Enterprise" },
  { id: "c4", name: "Solstice Media", region: "us-west", tier: "Starter" },
  { id: "c5", name: "Kestrel Robotics", region: "ap-northeast", tier: "Business" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Enter (in search)", action: "Confirm the currently highlighted pending selection." },
  { key: "Enter / Double-click (on option)", action: "Immediately select the record and close the dialog." },
  { key: "Escape", action: "Cancel and close the modal dialog without modifying the value." },
];

export function LookupPage() {
  const [selected, setSelected] = useState<Customer | null>(CUSTOMERS[0]);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Lookup", icon: "manage_search" },
              ]}
            />
            <Text as="h1" variant="h2">
              Lookup
            </Text>
            <Text variant="body2" muted>
              Modal record picker with custom search filtering, rich option rendering, clearable selection, and keyboard confirmation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="modal-picker"
              title="Modal Record Picker"
              description="Filter by name or region using searchFilter and render badges inside each option with renderItem."
            >
              <Stack gap={12} style={{ maxWidth: 420 }}>
                <Lookup
                  items={CUSTOMERS}
                  value={selected}
                  onChange={setSelected}
                  title="Select Customer"
                  placeholder="Pick a customer…"
                  searchPlaceholder="Filter by name or region…"
                  getItemKey={(c) => c.id}
                  getItemLabel={(c) => c.name}
                  searchFilter={(c, q) =>
                    c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)
                  }
                  renderItem={(c) => (
                    <Stack orientation="horizontal" justify="space-between" align="center" gap={8}>
                      <span>{c.name}</span>
                      <Badge severity="info" shade="lighter" pill>
                        {c.region}
                      </Badge>
                    </Stack>
                  )}
                />
                <Text variant="caption" muted>
                  Selected: {selected ? `${selected.name} (${selected.tier})` : "None"}
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="states"
              title="Disabled & Read-Only"
              description="Prevent opening the picker or clearing the value with disabled or readOnly."
            >
              <Stack orientation="horizontal" gap={24} wrap>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <FormField label="Disabled">
                    <Lookup
                      items={CUSTOMERS}
                      value={CUSTOMERS[1]}
                      disabled
                      getItemKey={(c) => c.id}
                      getItemLabel={(c) => c.name}
                      onChange={() => {}}
                    />
                  </FormField>
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <FormField label="Read-only">
                    <Lookup
                      items={CUSTOMERS}
                      value={CUSTOMERS[2]}
                      readOnly
                      getItemKey={(c) => c.id}
                      getItemLabel={(c) => c.name}
                      onChange={() => {}}
                    />
                  </FormField>
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Keyboard shortcuts inside the lookup modal dialog."
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Key</TableHeaderCell>
                    <TableHeaderCell>Action</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KEYBOARD_SHORTCUTS.map((row) => (
                    <TableRow key={row.key}>
                      <TableCell>
                        <code>{row.key}</code>
                      </TableCell>
                      <TableCell>{row.action}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "modal-picker", label: "Modal Record Picker" },
            { id: "states", label: "Disabled & Read-Only" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
