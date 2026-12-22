import { useState } from "react";
import {
  Breadcrumb,
  Card,
  FileInput,
  FormField,
  readFileAsDataUrl,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type FileInputMeta,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Navigate forward across FileInput buttons and interactive preview image." },
  { key: "Shift + Tab", action: "Navigate backward across FileInput buttons and preview image." },
  { key: "Enter / Space", action: "Activate the focused button or trigger onImageClick on the preview image." },
];

export function FileInputPage() {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<FileInputMeta>({ name: null, size: null });
  const [dataUrlPreview, setDataUrlPreview] = useState<string | null>(null);
  const [validatedFile, setValidatedFile] = useState<File | null>(null);
  const [events, setEvents] = useState<string[]>([]);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  const handleAvatarChange = (next: File | null) => {
    setFile(next);
    if (next) {
      logEvent(`onChange -> ${next.name} (${next.size} bytes)`);
      readFileAsDataUrl(next)
        .then((url) => setDataUrlPreview(`${url.slice(0, 64)}… (${url.length} chars)`))
        .catch(() => setDataUrlPreview(null));
    } else {
      logEvent("onChange -> null (cleared)");
      setDataUrlPreview(null);
    }
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "FileInput", icon: "attach_file" },
              ]}
            />
            <Text as="h1" variant="h2">
              FileInput
            </Text>
            <Text variant="body2" muted>
              Client-side single-file input with drag-and-drop, image preview, file metadata callbacks, base64 data URL reading helper, and max-size validation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="image-preview"
              title="Image Preview, Metadata & Data URL Helper"
              description="Bind value, onChange, and onFileMetaChange with accept='image/*' and readFileAsDataUrl()."
            >
              <Stack gap={12}>
                <FormField
                  label="Avatar Image"
                  helperText={meta.name ? `${meta.name} (${meta.size} bytes)` : "Select or drop an image"}
                >
                  <FileInput
                    value={file}
                    onChange={handleAvatarChange}
                    onFileMetaChange={setMeta}
                    accept="image/*"
                    deleteText="Remove avatar"
                    imageAlt="Uploaded avatar preview"
                    maxWidth={48}
                    maxHeight={48}
                    onImageClick={(f) => logEvent(`onImageClick -> ${f.name}`)}
                  />
                </FormField>
                {dataUrlPreview ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        readFileAsDataUrl() Output
                      </Text>
                      <Text variant="caption" muted>
                        <code>{dataUrlPreview}</code>
                      </Text>
                    </Stack>
                  </Card>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="validation-and-events"
              title="Max File Size & Event Log"
              description="Enforce maxFileSize (100 KB below) and handle rejections through onError."
            >
              <Stack gap={12}>
                <FormField label="Document (Max 100 KB)">
                  <FileInput
                    value={validatedFile}
                    maxFileSize={100 * 1024}
                    onChange={(f) => {
                      setValidatedFile(f);
                      logEvent(f ? `Accepted -> ${f.name}` : "Cleared validated file");
                    }}
                    onError={(msg) => logEvent(`onError -> ${msg}`)}
                  />
                </FormField>
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Event Log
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
              title="Disabled & Read-Only"
              description="Display pre-existing file metadata while blocking new selections or clears."
            >
              <Stack orientation="horizontal" gap={24} wrap>
                <FormField label="Disabled">
                  <FileInput
                    disabled
                    fileName="contract.pdf"
                    fileSize={245760}
                    onChange={() => {}}
                  />
                </FormField>
                <FormField label="Read-only">
                  <FileInput
                    readOnly
                    fileName="avatar.png"
                    fileSize={18432}
                    onChange={() => {}}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Keyboard support matching Radzen Blazor FileInput, including Enter/Space on clickable preview images."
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
            { id: "image-preview", label: "Image Preview & Data URL" },
            { id: "validation-and-events", label: "Max Size & Events" },
            { id: "states", label: "Disabled & Read-Only" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
