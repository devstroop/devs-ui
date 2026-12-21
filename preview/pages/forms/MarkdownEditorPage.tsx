import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  MarkdownEditor,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type MarkdownEditorHandle,
  type MarkdownEditorMode,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Ctrl / ⌘ + Z", action: "Undo the last change (including toolbar actions)." },
  { key: "Ctrl / ⌘ + Shift + Z / Ctrl + Y", action: "Redo the last undone change." },
  { key: "Ctrl / ⌘ + B", action: "Wrap selection in **bold** syntax." },
  { key: "Ctrl / ⌘ + I", action: "Wrap selection in *italic* syntax." },
  { key: "Ctrl / ⌘ + K", action: "Wrap selection in a [link](https://) template." },
];

export function MarkdownEditorPage() {
  const [md, setMd] = useState("## Rollout\n- Push **EdgeSnapshot** to all PoPs");
  const [mode, setMode] = useState<MarkdownEditorMode>("split");
  const [events, setEvents] = useState<string[]>([]);
  const editorRef = useRef<MarkdownEditorHandle>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "MarkdownEditor", icon: "edit_note" },
              ]}
            />
            <Text as="h1" variant="h2">
              MarkdownEditor
            </Text>
            <Text variant="body2" muted>
              Markdown editor with write, split, and live preview modes, formatting toolbar, custom toolbar slot, keyboard shortcuts, and imperative focus ref.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="split-mode"
              title="Controlled Split Mode & Command Log"
              description="Switch between write, split, and preview modes, add custom actions with toolbarExtra, and focus via ref."
            >
              <Stack gap={12}>
                <MarkdownEditor
                  ref={editorRef}
                  value={md}
                  onChange={setMd}
                  mode={mode}
                  onModeChange={(m) => {
                    setMode(m);
                    logEvent(`onModeChange -> ${m}`);
                  }}
                  onExecute={(cmd) => logEvent(`onExecute -> ${cmd}`)}
                  toolbarExtra={
                    <Button
                      size="sm"
                      type="button"
                      onClick={() => {
                        setMd((v) => `${v}\n\n---\n`);
                        logEvent("toolbarExtra -> divider");
                      }}
                    >
                      Divider
                    </Button>
                  }
                  rows={6}
                />
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" onClick={() => editorRef.current?.focus()}>
                    Focus Editor via Ref
                  </Button>
                </Stack>
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Command Log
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
              id="states"
              title="Read-Only, Disabled & Minimal Toolbar"
              description="Lock edits with readOnly/disabled or hide the toolbar with showToolbar={false}."
            >
              <Stack gap={16}>
                <FormField label="Read-only preview (no toolbar)">
                  <MarkdownEditor
                    value={"### Release Checklist\n- [x] Build passes\n- [x] Tests green"}
                    mode="preview"
                    readOnly
                    showToolbar={false}
                    minHeight={100}
                    onChange={() => {}}
                  />
                </FormField>
                <FormField label="Disabled">
                  <MarkdownEditor
                    value="Editing disabled."
                    disabled
                    minHeight={90}
                    rows={3}
                    onChange={() => {}}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Shortcuts"
              description="Built-in Markdown formatting shortcuts."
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
            { id: "split-mode", label: "Split Mode & Ref" },
            { id: "states", label: "States & Toolbar" },
            { id: "keyboard-navigation", label: "Keyboard Shortcuts" },
          ]}
        />
      </aside>
    </div>
  );
}
