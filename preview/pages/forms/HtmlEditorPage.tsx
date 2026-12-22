import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  HtmlEditor,
  SelectBar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type HtmlEditorHandle,
  type HtmlEditorMode,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Navigate to the editor toolbar or editing surface." },
  { key: "Ctrl / ⌘ + B", action: "Toggle bold on selected text." },
  { key: "Ctrl / ⌘ + I", action: "Toggle italic on selected text." },
  { key: "Ctrl / ⌘ + U", action: "Toggle underline on selected text." },
  { key: "Ctrl / ⌘ + Z", action: "Undo the last edit." },
  { key: "Enter / Escape", action: "Confirm or cancel inside the Link/Image inline bar." },
];

export function HtmlEditorPage() {
  const [html, setHtml] = useState("<p>Release <b>v0.4.2</b> notes.</p>");
  const [mode, setMode] = useState<HtmlEditorMode>("design");
  const [events, setEvents] = useState<string[]>([]);
  const editorRef = useRef<HtmlEditorHandle>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "HtmlEditor", icon: "code" },
              ]}
            />
            <Text as="h1" variant="h2">
              HtmlEditor
            </Text>
            <Text variant="body2" muted>
              Rich text WYSIWYG HTML editor with formatting toolbar, link/image inline bars, optional image upload handler, custom toolbar slot, design/source toggle, and imperative ref control.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="controlled-mode"
              title="Controlled Mode & Command Log"
              description="Toggle between design and source modes with mode/onModeChange and inspect commands via onExecute."
            >
              <Stack gap={12}>
                <SelectBar
                  options={[
                    { label: "Design", value: "design" },
                    { label: "Source", value: "source" },
                  ]}
                  value={mode}
                  onChange={(next) => setMode(next as HtmlEditorMode)}
                />
                <HtmlEditor
                  ref={editorRef}
                  value={html}
                  onChange={setHtml}
                  mode={mode}
                  onModeChange={setMode}
                  onExecute={(cmd) => logEvent(`onExecute -> ${cmd}`)}
                  onUploadImage={(file) =>
                    new Promise((resolve) => {
                      const reader = new FileReader();
                      reader.onload = () => resolve(String(reader.result ?? ""));
                      reader.readAsDataURL(file);
                    })
                  }
                  toolbarExtra={
                    <Button
                      size="sm"
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        editorRef.current?.execCommand(
                          "insertHTML",
                          `<em>${new Date().toLocaleDateString()}</em>`,
                        );
                      }}
                    >
                      Insert Date
                    </Button>
                  }
                />
                <Stack orientation="horizontal" gap={8} wrap>
                  <Button size="sm" onClick={() => editorRef.current?.focus()}>
                    Focus Editor via Ref
                  </Button>
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={() => editorRef.current?.execCommand("bold")}
                  >
                    Exec Bold via Ref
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
              description="Hide the formatting toolbar with showToolbar={false} or lock editing with readOnly/disabled."
            >
              <Stack gap={16}>
                <FormField label="Read-only (no toolbar)">
                  <HtmlEditor
                    value="<p>Approved summary locked for editing.</p>"
                    readOnly
                    showToolbar={false}
                    minHeight={80}
                    onChange={() => {}}
                  />
                </FormField>
                <FormField label="Disabled">
                  <HtmlEditor
                    value="<p>Editor is disabled.</p>"
                    disabled
                    minHeight={80}
                    onChange={() => {}}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Core formatting and inline prompt shortcuts."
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

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "controlled-mode", label: "Controlled Mode & Ref" },
            { id: "states", label: "States & Toolbar" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
