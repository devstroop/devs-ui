import { useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  Chip,
  type ChipSize,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  TextBox,
  Toc,
  type UiSeverity,
  type UiShade,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const VARIANTS: UiVariant[] = ["filled", "flat", "outlined", "text"];
const LIGHT_SURFACE_SEVERITIES: UiSeverity[] = [
  "primary",
  "secondary",
  "base",
  "info",
  "success",
  "warning",
  "danger",
  "dark",
];
const SHADES: UiShade[] = ["lighter", "light", "default", "dark", "darker"];
const SIZES: { label: string; size: ChipSize }[] = [
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

const INITIAL_RECIPIENTS = ["alice@devstroop.io", "bob@devstroop.io", "ops@devstroop.io"];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to the chip." },
  { key: "Space / Enter", action: "Activate or toggle a focused clickable chip." },
  { key: "Delete / Backspace", action: "Remove a focused removable chip via onRemove." },
];

export function ChipPage() {
  const [selectedTags, setSelectedTags] = useState<string[]>(["Design"]);
  const [sizeRemovable, setSizeRemovable] = useState<Record<ChipSize, boolean>>({
    md: true,
    sm: true,
    xs: true,
  });
  const [recipients, setRecipients] = useState<string[]>(INITIAL_RECIPIENTS);
  const [draftRecipient, setDraftRecipient] = useState("");
  const [events, setEvents] = useState<string[]>([]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
    setEvents((prev) => [`Toggled "${tag}"`, ...prev].slice(0, 5));
  };

  const addRecipient = () => {
    const trimmed = draftRecipient.trim();
    if (!trimmed || recipients.includes(trimmed)) return;
    setRecipients((prev) => [...prev, trimmed]);
    setDraftRecipient("");
    setEvents((prev) => [`Added "${trimmed}"`, ...prev].slice(0, 5));
  };

  const removeRecipient = (val: string) => {
    setRecipients((prev) => prev.filter((r) => r !== val));
    setEvents((prev) => [`Removed "${val}"`, ...prev].slice(0, 5));
  };

  const anySizeRemoved = !sizeRemovable.md || !sizeRemovable.sm || !sizeRemovable.xs;

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Chip", icon: "label" },
              ]}
            />
            <Text as="h1" variant="h2">
              Chip
            </Text>
            <Text variant="body2" muted>
              Compact tag and filter primitive supporting orthogonal variant, severity, and shade axes, sizes, icons, selection state, and removal.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="variants-and-severities"
              title="Variants & Severities"
              description="Compose variant (filled, flat, outlined, text) with any semantic severity. Light severity is shown on a dark surface."
            >
              <Stack gap={12}>
                {VARIANTS.map((variant) => (
                  <Stack key={variant} gap={6}>
                    <Text variant="overline" muted>
                      {variant}
                    </Text>
                    <Stack orientation="horizontal" gap={8} wrap align="center">
                      {LIGHT_SURFACE_SEVERITIES.map((severity) => (
                        <Chip
                          key={`${variant}-${severity}`}
                          label={severity}
                          variant={variant}
                          severity={severity}
                        />
                      ))}
                      <span
                        style={{
                          display: "inline-flex",
                          padding: "4px 6px",
                          borderRadius: "var(--ui-radius-sm)",
                          background: "var(--ui-dark)",
                        }}
                      >
                        <Chip label="light" variant={variant} severity="light" />
                      </span>
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="shades"
              title="Shades"
              description="Adjust visual intensity with shade (lighter, light, default, dark, darker)."
            >
              <Stack gap={10}>
                {(["primary", "success", "danger"] as UiSeverity[]).map((severity) => (
                  <Stack key={severity} orientation="horizontal" gap={8} wrap align="center">
                    <div style={{ width: 72 }}>
                      <Text variant="caption" muted>
                        {severity}
                      </Text>
                    </div>
                    {SHADES.map((shade) => (
                      <Chip
                        key={`${severity}-${shade}`}
                        label={shade}
                        severity={severity}
                        shade={shade}
                      />
                    ))}
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes-and-icons"
              title="Sizes & Icons"
              description="Use size (md, sm, xs) and pass a Material Symbol name or custom node to icon."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={8} wrap align="center">
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <Chip label="Default" size={size} icon="label" />
                    <Chip label="Featured" size={size} severity="primary" icon="star" />
                    <Chip
                      label="Verified"
                      size={size}
                      variant="outlined"
                      severity="success"
                      icon="check_circle"
                    />
                    {sizeRemovable[size] ? (
                      <Chip
                        label="Removable"
                        size={size}
                        severity="info"
                        shade="lighter"
                        icon="bolt"
                        onRemove={() =>
                          setSizeRemovable((prev) => ({ ...prev, [size]: false }))
                        }
                      />
                    ) : null}
                  </Stack>
                ))}
                {anySizeRemoved ? (
                  <div>
                    <Button
                      size="xs"
                      variant="outlined"
                      onClick={() => setSizeRemovable({ md: true, sm: true, xs: true })}
                    >
                      Restore removable chips
                    </Button>
                  </div>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="selected-and-events"
              title="Selected & Events"
              description="Click chips to toggle selection across variants (hover fills smoothly on outlined and text chips too)."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} wrap>
                  {["Design", "Engineering", "Docs", "QA"].map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      icon="tag"
                      selected={selectedTags.includes(tag)}
                      onClick={() => toggleTag(tag)}
                    />
                  ))}
                </Stack>
                <Stack orientation="horizontal" gap={8} wrap>
                  {["Outlined", "Flat"].map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      variant={tag === "Outlined" ? "outlined" : "flat"}
                      severity="primary"
                      selected={selectedTags.includes(tag)}
                      onClick={() => toggleTag(tag)}
                    />
                  ))}
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="add-remove"
              title="Add / Remove"
              description="Combine a TextBox with removable chips for recipient or tag lists. Press Enter to add, or focus a chip and press Delete/Backspace."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} align="center" wrap>
                  <TextBox
                    value={draftRecipient}
                    onChange={setDraftRecipient}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addRecipient();
                      }
                    }}
                    placeholder="Add email or tag..."
                    style={{ maxWidth: 260 }}
                  />
                  <Button
                    size="sm"
                    variant="filled"
                    severity="primary"
                    onClick={addRecipient}
                    disabled={!draftRecipient.trim()}
                  >
                    Add
                  </Button>
                  {recipients.length < INITIAL_RECIPIENTS.length ? (
                    <Button
                      size="sm"
                      variant="outlined"
                      onClick={() => setRecipients(INITIAL_RECIPIENTS)}
                    >
                      Reset
                    </Button>
                  ) : null}
                </Stack>

                <Stack orientation="horizontal" gap={8} wrap align="center">
                  {recipients.map((item) => (
                    <Chip
                      key={item}
                      label={item}
                      icon="person"
                      severity="primary"
                      shade="lighter"
                      removeChipTitle={`Remove ${item}`}
                      onRemove={() => removeRecipient(item)}
                    />
                  ))}
                </Stack>

                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Recent events
                      </Text>
                      {events.map((msg, i) => (
                        <Text key={`${msg}-${i}`} variant="caption" muted>
                          {msg}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="disabled-and-custom"
              title="Disabled & Custom Content"
              description="Disabled chips block clicks and removal; children can replace label for richer layouts."
            >
              <Stack orientation="horizontal" gap={8} wrap>
                <Chip label="Disabled" disabled />
                <Chip label="Disabled Selected" selected disabled />
                <Chip label="Disabled Removable" removable disabled onRemove={() => {}} />
                <Chip severity="warning" shade="lighter" icon="schedule">
                  <strong>v2.4</strong>&nbsp;beta
                </Chip>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Interactive and removable chips support keyboard activation and dismissal."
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
            { id: "variants-and-severities", label: "Variants & Severities" },
            { id: "shades", label: "Shades" },
            { id: "sizes-and-icons", label: "Sizes & Icons" },
            { id: "selected-and-events", label: "Selected & Events" },
            { id: "add-remove", label: "Add / Remove" },
            { id: "disabled-and-custom", label: "Disabled & Custom" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
