import {
  useEffect,
  useRef,
  useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  DataGrid,
  FormField,
  Numeric,
  Overlay,
  Row,
  Stack,
  Text,
  Toc,
  Icon,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const NODES = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", status: "Healthy", latency: "18 ms" },
  { id: "pop-2", name: "edge-beta", region: "eu-west", status: "Healthy", latency: "42 ms" },
  { id: "pop-3", name: "edge-gamma", region: "us-east", status: "Draining", latency: "95 ms" },
];

export function OverlayPage() {
  const [loading, setLoading] = useState(false);
  const [delay, setDelay] = useState<number | null>(300);
  const [minDuration, setMinDuration] = useState<number | null>(500);

  const [locked, setLocked] = useState(true);
  const [dimmed, setDimmed] = useState(false);

  const [importing, setImporting] = useState(false);
  const [step, setStep] = useState(1);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const schedule = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  const triggerReload = (ms: number) => {
    setLoading(true);
    schedule(() => setLoading(false), ms);
  };

  const triggerImport = () => {
    setImporting(true);
    setStep(1);
    schedule(() => setStep(2), 1000);
    schedule(() => setStep(3), 2000);
    schedule(() => {
      setImporting(false);
      setStep(1);
    }, 3000);
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "Overlay", icon: "layers" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Overlay
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="scoped-loading-overlay-delay-minimumduration" title="Scoped Loading Overlay (Delay & MinimumDuration)" bare>
              <Stack gap={12}>
                <div className="ui-preview-toolbar">
                  <Stack orientation="horizontal" gap={12} align="end" wrap>
                    <Button
                      variant="filled" severity="primary"
                      disabled={loading}
                      onClick={() => triggerReload(2000)}
                    >
                      <Icon name="refresh" size={14} />
                      <span>Reload (2s)</span>
                    </Button>
                    <Button disabled={loading} onClick={() => triggerReload(100)}>
                      <Icon name="bolt" size={14} />
                      <span>Quick reload (100ms)</span>
                    </Button>
                    <div style={{ width: 140 }}>
                      <FormField label="Delay (ms)">
                        <Numeric value={delay} min={0} max={2000} step={100} onChange={setDelay} />
                      </FormField>
                    </div>
                    <div style={{ width: 160 }}>
                      <FormField label="Min duration (ms)">
                        <Numeric value={minDuration} min={0} max={2000} step={100} onChange={setMinDuration} />
                      </FormField>
                    </div>
                  </Stack>
                </div>

                <Overlay
                  isBusy={loading}
                  text="Loading edge nodes…"
                  delay={delay ?? 0}
                  minimumDuration={minDuration ?? 0}
                >
                  <DataGrid
                    rows={NODES}
                    getRowKey={(r) => r.id}
                    paginated={false}
                    columns={[
                      { key: "name", header: "Node", render: (r) => r.name },
                      { key: "region", header: "Region", render: (r) => r.region },
                      { key: "status", header: "Status", render: (r) => r.status },
                      { key: "latency", header: "Latency", render: (r) => r.latency },
                    ]}
                  />
                </Overlay>
              </Stack>
            </DemoSection>

            <DemoSection id="custom-positioned-overlays" title="Custom & Positioned Overlays" bare>
              <Row columns={2} gap={16}>
                <Overlay
                  isBusy={locked}
                  blur
                  template={
                    <>
                      <Icon name="lock" size={22} />
                      <Text variant="subtitle2">Upgrade to view this report</Text>
                      <Button variant="filled" severity="primary" size="sm" onClick={() => setLocked(false)}>
                        Unlock
                      </Button>
                    </>
                  }
                >
                  <Card
                    title="Traffic Report"
                    action={
                      <Button size="sm" disabled={locked} onClick={() => setLocked(true)}>
                        Lock again
                      </Button>
                    }
                  >
                    <Stack gap={12}>
                      <Text variant="body2" muted>
                        Edge ingress volume grew 18% this quarter across Mumbai, Frankfurt, and Virginia PoPs.
                      </Text>
                      <div>
                        <Button size="sm">
                          <Icon name="download" size={14} />
                          <span>Download CSV</span>
                        </Button>
                      </div>
                    </Stack>
                  </Card>
                </Overlay>

                <div className="ui-preview-stage" style={{ position: "relative", overflow: "hidden" }}>
                  <Stack gap={12}>
                    <Text variant="subtitle1">Positioned Ancestor (Click to Dismiss)</Text>
                    <Text variant="body2" muted>
                      An overlay without children covers its closest positioned ancestor. Click the overlay surface to dismiss.
                    </Text>
                    <div>
                      <Button onClick={() => setDimmed(true)}>Show overlay</Button>
                    </div>
                  </Stack>
                  <Overlay
                    isBusy={dimmed}
                    closeOnClick
                    showBusyIndicator={false}
                    text="Click anywhere on this surface to dismiss"
                    onClose={() => setDimmed(false)}
                  />
                </div>
              </Row>
            </DemoSection>

            <DemoSection id="fullscreen-overlay" title="FullScreen Overlay">
              <Stack orientation="horizontal" gap={12} align="center">
                <Button variant="filled" severity="primary" disabled={importing} onClick={triggerImport}>
                  <Icon name="upload" size={14} />
                  <span>Import snapshot (3s)</span>
                </Button>
                <Text variant="body2" muted>
                  Blocks the entire viewport with a frosted blur and live step status.
                </Text>
              </Stack>
              <Overlay
                isBusy={importing}
                fullScreen
                blur
                busyIndicatorSize={48}
                text={`Importing snapshot… step ${step} of 3`}
              />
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
          items={
            [
            { id: "scoped-loading-overlay-delay-minimumduration", label: "Scoped Loading Overlay (Delay & MinimumDuration)" },
            { id: "custom-positioned-overlays", label: "Custom & Positioned Overlays" },
            { id: "fullscreen-overlay", label: "FullScreen Overlay" },
            ]
          }
        />
      </aside>
    </div>
  );
}
