import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FileUpload,
  FormField,
  Icon,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type UploadHandle,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Navigate forward across Upload buttons." },
  { key: "Shift + Tab", action: "Navigate backward across Upload buttons." },
  { key: "Enter / Space", action: "Activate the focused Upload button." },
];

export function FileUploadPage({ onAction }: { onAction: (msg: string) => void }) {
  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [customFiles, setCustomFiles] = useState<File[]>([]);
  const [events, setEvents] = useState<string[]>([]);
  const refUpload = useRef<UploadHandle>(null);
  const customListRef = useRef<UploadHandle>(null);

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
                { label: "FileUpload", icon: "cloud_upload" },
              ]}
            />
            <Text as="h1" variant="h2">
              FileUpload
            </Text>
            <Text variant="body2" muted>
              Multi-file upload component with drag-and-drop, extension/size/count validation, progress bar, custom choose template, optional custom file list, and imperative ref control.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="validation-and-progress"
              title="Extension Filter, Max Count & Progress"
              description="Validate allowedExtensions (.png, .jpg, .pdf) and maxFileCount (3), and display upload progress."
            >
              <Stack gap={12}>
                <FileUpload
                  multiple
                  allowedExtensions={[".png", ".jpg", ".pdf"]}
                  maxFileCount={3}
                  progress={progress}
                  icon="cloud_upload"
                  deleteText="Remove"
                  onRejected={(list) => {
                    const msg = `Rejected ${list.length} file(s)`;
                    onAction(msg);
                    logEvent(`onRejected -> ${msg}`);
                  }}
                  onUpload={async (files) => {
                    setProgress(40);
                    onAction(`Uploading ${files.length} file(s)…`);
                    logEvent(`onUpload -> ${files.length} file(s)`);
                    await new Promise((r) => setTimeout(r, 250));
                    setProgress(100);
                  }}
                  onComplete={(files) => {
                    onAction(`Uploaded ${files.length} file(s)`);
                    logEvent(`onComplete -> ${files.length} file(s)`);
                  }}
                />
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
              id="imperative-ref"
              title="Imperative Ref Controls"
              description="Trigger upload(), clearFiles(), or focus() from external buttons using ref."
            >
              <Stack gap={12}>
                <FileUpload
                  ref={refUpload}
                  multiple
                  appendFiles
                  onUpload={async (files) => {
                    logEvent(`ref.upload -> ${files.length} file(s)`);
                  }}
                  onComplete={(files) => onAction(`Uploaded ${files.length} via ref`)}
                />
                <Stack orientation="horizontal" gap={8} wrap>
                  <Button size="sm" onClick={() => void refUpload.current?.upload()}>
                    Upload via Ref
                  </Button>
                  <Button size="sm" variant="outlined" onClick={() => refUpload.current?.clearFiles()}>
                    Clear via Ref
                  </Button>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="choose-template"
              title="Custom Choose Template"
              description="Replace the default button content using chooseTemplate while keeping selection and drag-and-drop."
            >
              <FileUpload
                chooseTemplate={
                  <Stack orientation="horizontal" gap={6} align="center">
                    <Icon name="upload_file" size={14} />
                    <span>Drop invoices or click to browse</span>
                  </Stack>
                }
                accept=".pdf"
                onSelect={(files) => logEvent(`chooseTemplate -> ${files.length} selected`)}
              />
            </DemoSection>

            <DemoSection
              id="custom-file-list"
              title="Custom File List"
              description="Set showFileList={false} to render selected files yourself and remove items via ref.removeFile()."
            >
              <Stack gap={12}>
                <FileUpload
                  ref={customListRef}
                  multiple
                  showFileList={false}
                  onSelect={setCustomFiles}
                />
                {customFiles.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={8}>
                      {customFiles.map((f) => (
                        <Stack
                          key={f.name}
                          orientation="horizontal"
                          justify="space-between"
                          align="center"
                        >
                          <Text variant="caption">
                            {f.name} ({(f.size / 1024).toFixed(1)} KB)
                          </Text>
                          <Button
                            size="sm"
                            variant="text"
                            onClick={() => customListRef.current?.removeFile(f.name)}
                          >
                            Remove
                          </Button>
                        </Stack>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="disabled-and-keyboard"
              title="Disabled State & Keyboard Navigation"
              description="Lock selection with disabled. Standard button focus and activation shortcuts apply."
            >
              <Stack gap={16}>
                <FormField label="Disabled Upload">
                  <FileUpload disabled />
                </FormField>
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
              </Stack>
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
            { id: "validation-and-progress", label: "Validation & Progress" },
            { id: "imperative-ref", label: "Imperative Ref" },
            { id: "choose-template", label: "Choose Template" },
            { id: "custom-file-list", label: "Custom File List" },
            { id: "disabled-and-keyboard", label: "Disabled & Keyboard" },
          ]}
        />
      </aside>
    </div>
  );
}
