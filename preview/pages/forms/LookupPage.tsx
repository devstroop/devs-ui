import { useState } from "react";
import { Badge, Breadcrumb, Lookup, Stack, Text } from "../../../src";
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

export function LookupPage() {
  const [selected, setSelected] = useState<Customer | null>(CUSTOMERS[0]);

  return (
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
      </Stack>

      <DemoSection title="Modal Record Picker">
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
                <Badge severity="info" shade="lighter" pill>{c.region}</Badge>
              </Stack>
            )}
          />
          <Text variant="caption" muted>
            Selected: {selected ? `${selected.name} (${selected.tier})` : "None"}
          </Text>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
