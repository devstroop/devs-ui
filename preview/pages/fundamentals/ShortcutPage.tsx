import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  Column,
  Row,
  Shortcut,
  ShortcutLabel,
  ShortcutProvider,
  Stack,
  Table,
  Text,
  TextBox,
  Toc,
  useShortcutRegistry,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYS_SYNTAX = [
  {
    key: "Ctrl+S",
    desc: "Key with modifiers (Ctrl, Alt, Shift, Meta in any order or case).",
  },
  {
    key: "Mod+S",
    desc: "Command+S on Apple devices and Ctrl+S elsewhere.",
  },
  {
    key: "Escape, F2, Delete, ArrowUp, PageDown, Space, Enter",
    desc: "Named keys. Short aliases such as Esc, Del, Up, and PgDn work too.",
  },
  {
    key: "?",
    desc: "A shifted character. Shift is not required in the shortcut definition.",
  },
  {
    key: "G I",
    desc: "Key sequence: press G, release it, then press I within sequenceTimeout.",
  },
  {
    key: "Ctrl+Y, Ctrl+Shift+Z",
    desc: "Comma-separated alternative shortcuts for the same action.",
  },
  {
    key: "Ctrl+Plus, Ctrl+Comma",
    desc: "Literal plus and comma keys (or array form [\"Ctrl\", \"+\"]).",
  },
];

function ShortcutCheatSheet() {
  const shortcuts = useShortcutRegistry();
  return (
    <Stack gap={8}>
      {shortcuts.map((entry) => (
        <Stack key={entry.id} orientation="horizontal" gap={12} align="center" justify="space-between">
          <Text variant="body2">
            {entry.description ?? entry.keys}{" "}
            {entry.scoped ? (
              <Text variant="caption" muted>
                (scoped)
              </Text>
            ) : null}
          </Text>
          <ShortcutLabel keys={entry.keys} size="sm" />
        </Stack>
      ))}
    </Stack>
  );
}

export function ShortcutPage({ onAction }: { onAction: (msg: string) => void }) {
  const [count, setCount] = useState(0);
  const [chordCount, setChordCount] = useState(0);
  const [repeatCount, setRepeatCount] = useState(0);
  const [leftCount, setLeftCount] = useState(0);
  const [rightCount, setRightCount] = useState(0);
  const [leftNote, setLeftNote] = useState("");
  const [rightNote, setRightNote] = useState("");

  return (
    <ShortcutProvider>
      <div className="ui-preview-grid">
        <div className="ui-preview-content">
          <Stack gap={16}>
            <Stack gap={4}>
              <Breadcrumb
                items={[
                  { label: "Fundamentals", icon: "format_shapes" },
                  { label: "Shortcut", icon: "keyboard" },
                ]}
              />
              <Text as="h1" variant="h2">
                Shortcut
              </Text>
            </Stack>

            <Stack gap={24}>
              <DemoSection id="sizes" title="ShortcutLabel Sizes, Sequences & Alternatives">
                <Stack gap={12}>
                  <Stack orientation="horizontal" gap={16} align="center" wrap>
                    <ShortcutLabel keys="Mod+K" size="sm" />
                    <ShortcutLabel keys={["Ctrl", "Shift", "P"]} size="md" />
                    <ShortcutLabel keys="Mod+Enter" size="lg" />
                  </Stack>
                  <Stack orientation="horizontal" gap={16} align="center" wrap>
                    <ShortcutLabel keys="G I" />
                    <ShortcutLabel keys="Ctrl+Y, Ctrl+Shift+Z" />
                  </Stack>
                </Stack>
              </DemoSection>

              <DemoSection id="listener" title="Live Global, Sequence & Repeat Listeners">
                <Stack gap={12}>
                  <Stack orientation="horizontal" gap={12} align="center" wrap>
                    <Text variant="body2">Global</Text>
                    <Shortcut
                      keys="Mod+Shift+K"
                      description="Increment global counter"
                      onTrigger={() => {
                        setCount((c) => c + 1);
                        onAction("Shortcut Mod+Shift+K triggered");
                      }}
                    />
                    <Badge severity="info" shade="lighter" pill>
                      {count} triggers
                    </Badge>
                  </Stack>
                  <Stack orientation="horizontal" gap={12} align="center" wrap>
                    <Text variant="body2">Sequence</Text>
                    <Shortcut
                      keys="G I"
                      description="Go to inbox chord"
                      onTrigger={() => {
                        setChordCount((c) => c + 1);
                        onAction("Sequence G then I triggered");
                      }}
                    />
                    <Badge severity="success" shade="lighter" pill>
                      {chordCount} chords
                    </Badge>
                  </Stack>
                  <Stack orientation="horizontal" gap={12} align="center" wrap>
                    <Text variant="body2">Hold to repeat (allowRepeat)</Text>
                    <Shortcut
                      keys="Alt+ArrowUp"
                      allowRepeat
                      description="Increment counter while held"
                      onTrigger={() => setRepeatCount((c) => c + 1)}
                    />
                    <Badge severity="warning" shade="lighter" pill>
                      {repeatCount} repeats
                    </Badge>
                  </Stack>
                </Stack>
              </DemoSection>

              <DemoSection
                id="scoped"
                title="Scoped Shortcuts & Smart Input Handling"
                description="Both panels bind Mod+Enter independently. Modifier combos work inside inputs by default while bare keys like G I are ignored."
              >
                <Row gap={16}>
                  <Column span={12} spanMD={6}>
                    <Shortcut
                      keys="Mod+Enter"
                      description="Submit Panel A note"
                      onTrigger={() => {
                        setLeftCount((c) => c + 1);
                        onAction("Panel A Mod+Enter triggered");
                      }}
                    >
                      <Card>
                        <Stack gap={8}>
                          <Stack orientation="horizontal" justify="space-between" align="center">
                            <Text variant="subtitle2">Panel A</Text>
                            <Badge severity="primary" shade="lighter" pill>
                              {leftCount} submits
                            </Badge>
                          </Stack>
                          <TextBox
                            value={leftNote}
                            onChange={setLeftNote}
                            placeholder="Focus here and press Mod+Enter…"
                            aria-label="Panel A shortcut input"
                          />
                        </Stack>
                      </Card>
                    </Shortcut>
                  </Column>
                  <Column span={12} spanMD={6}>
                    <Shortcut
                      keys="Mod+Enter"
                      description="Submit Panel B note"
                      onTrigger={() => {
                        setRightCount((c) => c + 1);
                        onAction("Panel B Mod+Enter triggered");
                      }}
                    >
                      <Card>
                        <Stack gap={8}>
                          <Stack orientation="horizontal" justify="space-between" align="center">
                            <Text variant="subtitle2">Panel B</Text>
                            <Badge severity="success" shade="lighter" pill>
                              {rightCount} submits
                            </Badge>
                          </Stack>
                          <TextBox
                            value={rightNote}
                            onChange={setRightNote}
                            placeholder="Focus here and press Mod+Enter…"
                            aria-label="Panel B shortcut input"
                          />
                        </Stack>
                      </Card>
                    </Shortcut>
                  </Column>
                </Row>
              </DemoSection>

              <DemoSection id="registry" title="Shortcut Registry Cheat-Sheet">
                <Card>
                  <ShortcutCheatSheet />
                </Card>
              </DemoSection>

              <DemoSection id="keys-syntax" title="Keys Syntax" bare>
                <Table>
                  <thead>
                    <tr>
                      <th>Key Expression</th>
                      <th>Behavior</th>
                    </tr>
                  </thead>
                  <tbody>
                    {KEYS_SYNTAX.map((row) => (
                      <tr key={row.key}>
                        <td>
                          <code className="ui-mono">{row.key}</code>
                        </td>
                        <td>{row.desc}</td>
                      </tr>
                    ))}
                  </tbody>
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
              { id: "sizes", label: "ShortcutLabel Sizes & Sequences" },
              { id: "listener", label: "Global, Sequence & Repeat" },
              { id: "scoped", label: "Scoped Shortcuts & Inputs" },
              { id: "registry", label: "Shortcut Registry Cheat-Sheet" },
              { id: "keys-syntax", label: "Keys Syntax" },
            ]}
          />
        </aside>
      </div>
    </ShortcutProvider>
  );
}
