import {
  Breadcrumb,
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

const SIZING_CLASSES = [
  { cls: ".dx-w-100", css: "width: 100%;", usage: "Fill full container width" },
  { cls: ".dx-w-auto", css: "width: auto;", usage: "Shrink-wrap to intrinsic content width" },
  { cls: ".dx-h-100", css: "height: 100%;", usage: "Fill full container height" },
  { cls: ".dx-h-auto", css: "height: auto;", usage: "Size height to intrinsic content" },
  { cls: ".dx-mw-100", css: "max-width: 100%;", usage: "Prevent horizontal overflow past parent width" },
  { cls: ".dx-mh-100", css: "max-height: 100%;", usage: "Prevent vertical overflow past parent height" },
];

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function SizingPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Sizing", icon: "open_in_full" },
              ]}
            />
            <Text as="h1" variant="h2">
              Sizing
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Width, height, and max-size utility classes from <code>utilities.scss</code>. Click
              any class to copy it.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="width-height-demo"
              title="Width & height demos"
              description="Compare intrinsic (.dx-w-auto / .dx-h-auto) against full-container (.dx-w-100 / .dx-h-100) sizing."
            >
              <Stack gap={16}>
                <Stack gap={8}>
                  <Text variant="h6" as="h3">
                    Width
                  </Text>
                  <div className="dx-p-3 dx-border dx-rounded-sm dx-bg-surface-subtle">
                    <Stack gap={8}>
                      <div className="dx-w-100 dx-bg-primary dx-color-on-primary dx-px-3 dx-py-2 dx-rounded-sm dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                        .dx-w-100
                      </div>
                      <div className="dx-w-auto dx-bg-secondary dx-color-on-secondary dx-px-3 dx-py-2 dx-rounded-sm dx-mono" style={{ fontSize: "var(--dx-text-xs)", alignSelf: "flex-start" }}>
                        .dx-w-auto
                      </div>
                    </Stack>
                  </div>
                </Stack>

                <Stack gap={8}>
                  <Text variant="h6" as="h3">
                    Height
                  </Text>
                  <div
                    className="dx-d-flex dx-gap-3 dx-p-3 dx-border dx-rounded-sm dx-bg-surface-subtle dx-items-start"
                    style={{ height: 120 }}
                  >
                    <div className="dx-h-100 dx-bg-primary dx-color-on-primary dx-px-3 dx-py-2 dx-rounded-sm dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                      .dx-h-100
                    </div>
                    <div className="dx-h-auto dx-bg-secondary dx-color-on-secondary dx-px-3 dx-py-2 dx-rounded-sm dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                      .dx-h-auto
                    </div>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizing-reference"
              title="Reference"
              description="All available sizing utility classes."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>CSS class</TableHeaderCell>
                    <TableHeaderCell>Declaration</TableHeaderCell>
                    <TableHeaderCell>Usage</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SIZING_CLASSES.map((item) => (
                    <TableRow key={item.cls}>
                      <TableCell>
                        <button
                          type="button"
                          className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                          onClick={() => handleCopy(item.cls)}
                          style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        >
                          {item.cls}
                        </button>
                      </TableCell>
                      <TableCell>
                        <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                          {item.css}
                        </span>
                      </TableCell>
                      <TableCell>{item.usage}</TableCell>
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
            { id: "width-height-demo", label: "Width & height demos" },
            { id: "sizing-reference", label: "Reference" },
          ]}
        />
      </aside>
    </div>
  );
}
