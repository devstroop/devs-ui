import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  CheckBox,
  Drawer,
  Stack,
  Text,
  Toc,
  type DrawerSide,
  type DrawerSizeRect,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DrawerPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [side, setSide] = useState<DrawerSide>("right");
  const [resizable, setResizable] = useState(false);
  const [showMask, setShowMask] = useState(true);
  const [lastSize, setLastSize] = useState<DrawerSizeRect | null>(null);

  const [guardOpen, setGuardOpen] = useState(false);
  const [allowGuardClose, setAllowGuardClose] = useState(false);

  const [customHeaderOpen, setCustomHeaderOpen] = useState(false);

  const openWith = (nextSide: DrawerSide, opts?: { resizable?: boolean; showMask?: boolean }) => {
    setSide(nextSide);
    setResizable(opts?.resizable ?? false);
    setShowMask(opts?.showMask ?? true);
    setLastSize(null);
    setDrawerOpen(true);
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Drawer", icon: "dock_to_right" },
              ]}
            />
            <Text as="h1" variant="h2">
              Drawer
            </Text>
            <Text variant="body2" muted>
              Four-side slide-over panel with modal or non-modal (showMask=false) interaction,
              pointer & keyboard edge resizing, and async close guards.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="drawer-sides"
              title="Sides, Resizing & Non-Modal"
              description="Open on any edge, drag the inner handle or press arrow keys to resize, or disable the backdrop mask."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} wrap>
                  <Button variant="filled" severity="primary" onClick={() => openWith("right")}>
                    Right Drawer
                  </Button>
                  <Button variant="outlined" onClick={() => openWith("left")}>
                    Left Drawer
                  </Button>
                  <Button variant="outlined" onClick={() => openWith("top")}>
                    Top Drawer
                  </Button>
                  <Button variant="outlined" onClick={() => openWith("bottom")}>
                    Bottom Drawer
                  </Button>
                  <Button variant="outlined" onClick={() => openWith("right", { resizable: true })}>
                    Resizable Drawer
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => openWith("right", { resizable: true, showMask: false })}
                  >
                    Non-Modal (No Mask)
                  </Button>
                </Stack>
                {lastSize ? (
                  <Text variant="caption" muted>
                    Last resized dimensions: {lastSize.width}px × {lastSize.height}px
                  </Text>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="drawer-guard"
              title="Close Guard (canClose) & Custom Header"
              description="Prevent accidental dismissal with canClose, or hide the default title bar with showTitle={false}."
            >
              <Stack orientation="horizontal" gap={8} wrap>
                <Button variant="outlined" onClick={() => setGuardOpen(true)}>
                  Drawer with canClose
                </Button>
                <Button variant="outlined" onClick={() => setCustomHeaderOpen(true)}>
                  Custom Header (showTitle=false)
                </Button>
              </Stack>
            </DemoSection>
          </Stack>

          <Drawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title="Tunnel Inspector"
            side={side}
            resizable={resizable}
            showMask={showMask}
            onResize={setLastSize}
            footer={
              <Button size="sm" variant="filled" severity="primary" onClick={() => setDrawerOpen(false)}>
                Close
              </Button>
            }
          >
            <Stack gap={10}>
              <Text variant="body2" muted>
                Slide-over drawer ({side}
                {resizable ? ", resizable" : ""}
                {!showMask ? ", non-modal" : ""}) for inspecting tunnel metadata and live sessions.
              </Text>
              {resizable ? (
                <Badge severity="info" variant="flat">
                  {lastSize
                    ? `${lastSize.width}px × ${lastSize.height}px`
                    : "Drag inner edge or focus separator + Arrow keys"}
                </Badge>
              ) : null}
            </Stack>
          </Drawer>

          <Drawer
            open={guardOpen}
            onClose={() => {
              setGuardOpen(false);
              setAllowGuardClose(false);
            }}
            title="Edit Routing Rules"
            closeOnOverlayClick={false}
            canClose={() => allowGuardClose}
            footer={
              <Button
                size="sm"
                variant="filled"
                severity="primary"
                disabled={!allowGuardClose}
                onClick={() => {
                  setGuardOpen(false);
                  setAllowGuardClose(false);
                }}
              >
                Save & Close
              </Button>
            }
          >
            <Stack gap={12}>
              <Text variant="body2" muted>
                Escape and the close button are blocked by <code>canClose</code> until you confirm
                below.
              </Text>
              <CheckBox
                checked={allowGuardClose}
                onChange={setAllowGuardClose}
                label="Confirm changes ready"
              />
            </Stack>
          </Drawer>

          <Drawer
            open={customHeaderOpen}
            onClose={() => setCustomHeaderOpen(false)}
            showTitle={false}
            showClose={false}
            ariaLabel="Quick Filters"
            width={340}
          >
            <Stack gap={12}>
              <Stack orientation="horizontal" align="center" justify="space-between">
                <Text variant="subtitle1">Custom Header Bar</Text>
                <Button
                  size="sm"
                  variant="text"
                  icon="close"
                  aria-label="Dismiss filters"
                  onClick={() => setCustomHeaderOpen(false)}
                />
              </Stack>
              <Text variant="body2" muted>
                Render your own header layout by setting <code>showTitle=false</code> and{" "}
                <code>showClose=false</code>.
              </Text>
            </Stack>
          </Drawer>
        </Stack>
      </div>

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "drawer-sides", label: "Sides, Resizing & Non-Modal" },
            { id: "drawer-guard", label: "Close Guard & Custom Header" },
          ]}
        />
      </aside>
    </div>
  );
}
