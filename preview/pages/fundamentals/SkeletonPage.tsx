import { useState } from "react";
import {
  Avatar,
  Badge,
  Breadcrumb,
  Card,
  Column,
  Row,
  Skeleton,
  Stack,
  Switch,
  Table,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SAMPLE_NODES = [
  { id: "edge-01", region: "ap-south-1", latency: "18 ms", status: "online" as const },
  { id: "edge-02", region: "eu-west-1", latency: "42 ms", status: "online" as const },
  { id: "edge-03", region: "us-east-1", latency: "112 ms", status: "degraded" as const },
  { id: "edge-04", region: "ap-northeast-1", latency: "29 ms", status: "online" as const },
];

export function SkeletonPage() {
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(true);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Skeleton", icon: "view_agenda" },
              ]}
            />
            <Text as="h1" variant="h2">
              Skeleton
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="shapes" title="Basic Shapes">
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={16} align="center">
                  <Skeleton variant="circular" width={40} height={40} />
                  <Stack gap={6} style={{ flex: 1 }}>
                    <Skeleton variant="text" width="45%" />
                    <Skeleton variant="text" width="80%" />
                  </Stack>
                </Stack>
                <Row gap={12}>
                  <Column span={6}>
                    <Stack gap={4}>
                      <Text variant="caption" muted>
                        rectangular (border-radius: 0)
                      </Text>
                      <Skeleton variant="rectangular" height={64} />
                    </Stack>
                  </Column>
                  <Column span={6}>
                    <Stack gap={4}>
                      <Text variant="caption" muted>
                        rounded (--dx-radius-md)
                      </Text>
                      <Skeleton variant="rounded" height={64} />
                    </Stack>
                  </Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection id="animations" title="Animations (Pulse, Wave, None)">
              <Row gap={16}>
                <Column span={4}>
                  <Stack gap={8}>
                    <Text variant="subtitle2">Pulse (Default)</Text>
                    <Skeleton animation="pulse" />
                    <Skeleton animation="pulse" />
                    <Skeleton animation="pulse" width="60%" />
                  </Stack>
                </Column>
                <Column span={4}>
                  <Stack gap={8}>
                    <Text variant="subtitle2">Wave</Text>
                    <Skeleton animation="wave" />
                    <Skeleton animation="wave" />
                    <Skeleton animation="wave" width="60%" />
                  </Stack>
                </Column>
                <Column span={4}>
                  <Stack gap={8}>
                    <Text variant="subtitle2">None</Text>
                    <Skeleton animation="none" />
                    <Skeleton animation="none" />
                    <Skeleton animation="none" width="60%" />
                  </Stack>
                </Column>
              </Row>
            </DemoSection>

            <DemoSection id="text-size" title="Text Size Inheritance (0.75em)">
              <Stack gap={10}>
                <Text variant="h1" as="p">
                  <Skeleton animation="wave" width="12rem" /> Heading 1
                </Text>
                <Text variant="h3" as="p">
                  <Skeleton animation="wave" width="12rem" /> Heading 3
                </Text>
                <Text variant="h5" as="p">
                  <Skeleton animation="wave" width="12rem" /> Heading 5
                </Text>
                <Text variant="body1">
                  <Skeleton animation="wave" width="12rem" /> Body 1
                </Text>
                <Text variant="caption">
                  <Skeleton animation="wave" width="12rem" /> Caption
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection id="card-loading" title="Interactive Card Loading Toggle">
              <Stack gap={12}>
                <Switch
                  checked={loading}
                  onChange={setLoading}
                  label={loading ? "Loading state (Skeleton)" : "Loaded state"}
                />
                <Card style={{ maxWidth: 380 }}>
                  {loading ? (
                    <Stack gap={12}>
                      <Stack orientation="horizontal" gap={12} align="center">
                        <Skeleton variant="circular" animation="wave" width={44} height={44} />
                        <Stack gap={6} style={{ flex: 1 }}>
                          <Skeleton animation="wave" width="55%" />
                          <Skeleton animation="wave" width="35%" />
                        </Stack>
                      </Stack>
                      <Skeleton variant="rounded" animation="wave" height={96} />
                      <Skeleton animation="wave" width="90%" />
                      <Skeleton animation="wave" width="70%" />
                    </Stack>
                  ) : (
                    <Stack gap={12}>
                      <Stack orientation="horizontal" gap={12} align="center">
                        <Avatar name="Ada Lovelace" size="lg" severity="primary" status="online" />
                        <Stack gap={2}>
                          <Text variant="subtitle1">Ada Lovelace</Text>
                          <Badge severity="success" shade="lighter" pill>
                            Systems Architect
                          </Badge>
                        </Stack>
                      </Stack>
                      <Text variant="body2" muted>
                        Token-driven skeleton placeholders match surrounding typography and layout
                        dimensions before data arrives.
                      </Text>
                    </Stack>
                  )}
                </Card>
              </Stack>
            </DemoSection>

            <DemoSection
              id="table-loading"
              title="Data Table Loading State"
              description="Mimic table rows and status pills with wave skeletons while remote data is fetching."
              action={
                <Switch
                  checked={tableLoading}
                  onChange={setTableLoading}
                  label={tableLoading ? "Loading rows" : "Loaded rows"}
                />
              }
            >
              <Table>
                <thead>
                  <tr>
                    <th>Node ID</th>
                    <th>Region</th>
                    <th>Latency</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tableLoading
                    ? Array.from({ length: 4 }, (_, i) => (
                        <tr key={i}>
                          <td>
                            <Skeleton animation="wave" width="5rem" />
                          </td>
                          <td>
                            <Skeleton animation="wave" width="7rem" />
                          </td>
                          <td>
                            <Skeleton animation="wave" width="3.5rem" />
                          </td>
                          <td>
                            <Skeleton variant="rounded" animation="wave" width={64} height={20} />
                          </td>
                        </tr>
                      ))
                    : SAMPLE_NODES.map((node) => (
                        <tr key={node.id}>
                          <td>
                            <code className="dx-mono">{node.id}</code>
                          </td>
                          <td>{node.region}</td>
                          <td>{node.latency}</td>
                          <td>
                            <Badge
                              severity={node.status === "online" ? "success" : "warning"}
                              shade="lighter"
                              pill
                            >
                              {node.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                </tbody>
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
            { id: "shapes", label: "Basic Shapes" },
            { id: "animations", label: "Animations (Pulse, Wave, None)" },
            { id: "text-size", label: "Text Size Inheritance (0.75em)" },
            { id: "card-loading", label: "Interactive Card Loading Toggle" },
            { id: "table-loading", label: "Data Table Loading State" },
          ]}
        />
      </aside>
    </div>
  );
}
