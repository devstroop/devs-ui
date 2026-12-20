import { Breadcrumb, Carousel, Stack, Text } from "../../../src";

export function CarouselPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Layout", icon: "grid_view" },
              { label: "Carousel", icon: "view_carousel" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Carousel
        </Text>
      </Stack>
          <Carousel
        items={[
          <div key="1" style={{ padding: 24, textAlign: "center" }}>
            <Text variant="subtitle1">Slide 1 — Global Edge PoPs</Text>
          </div>,
          <div key="2" style={{ padding: 24, textAlign: "center" }}>
            <Text variant="subtitle1">Slide 2 — Zero-Trust Tunnels</Text>
          </div>,
          <div key="3" style={{ padding: 24, textAlign: "center" }}>
            <Text variant="subtitle1">Slide 3 — Centralized ACME TLS</Text>
          </div>,
        ]}
      />
    </Stack>
  );
}
