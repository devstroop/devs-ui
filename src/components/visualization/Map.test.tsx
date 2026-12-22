import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Map,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  computeBounds,
  fitBoundsToViewport,
  getTileUrl,
  latLngToWorldPx,
  parseWktPolygon,
  toWktPolygon,
  worldPxToLatLng,
} from "./Map.js";

const BENGALURU_WKT =
  "POLYGON((77.50 12.90, 77.65 12.90, 77.65 13.05, 77.50 13.05, 77.50 12.90))";

const MULTI_WKT =
  "MULTIPOLYGON(((77.5 12.9, 77.6 12.9, 77.6 13.0, 77.5 12.9)), ((77.7 13.0, 77.8 13.0, 77.8 13.1, 77.7 13.0)))";

describe("Map", () => {
  it("round-trips Web Mercator projection coordinates", () => {
    const [x, y] = latLngToWorldPx(25.5941, 85.1376, 10);
    const [lat, lng] = worldPxToLatLng(x, y, 10);
    expect(lat).toBeCloseTo(25.5941, 4);
    expect(lng).toBeCloseTo(85.1376, 4);
  });

  it("parses and serializes WKT POLYGON and MULTIPOLYGON geometries", () => {
    const poly = parseWktPolygon(BENGALURU_WKT);
    expect(poly).not.toBeNull();
    expect(poly?.type).toBe("Polygon");
    expect(poly && toWktPolygon(poly)).toBe(
      "POLYGON((77.5 12.9, 77.65 12.9, 77.65 13.05, 77.5 13.05, 77.5 12.9))",
    );

    const multi = parseWktPolygon(MULTI_WKT);
    expect(multi?.type).toBe("MultiPolygon");
    expect(multi?.coordinates).toHaveLength(2);
    expect(parseWktPolygon("LINESTRING(0 0, 1 1)")).toBeNull();
    expect(parseWktPolygon("POLYGON((0 0, 1 0, 1 1, 0 0)")).toBeNull();
  });

  it("renders OpenStreetMap slippy tile images and attribution", () => {
    const { container } = render(
      <Map defaultCenter={[25.5941, 85.1376]} defaultZoom={6} width={600} height={400} />,
    );
    const tiles = container.querySelectorAll("img.dx-map__tile");
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles[0]?.getAttribute("src")).toMatch(
      /^https:\/\/tile\.openstreetmap\.org\/6\/\d+\/\d+\.png$/,
    );
    expect(screen.getByText(OSM_ATTRIBUTION)).toBeTruthy();
    expect(getTileUrl(OSM_TILE_URL, 6, 46, 27)).toBe(
      "https://tile.openstreetmap.org/6/46/27.png",
    );
  });

  it("supports zoom controls and fires onViewChange and onBoundsChange", () => {
    const onViewChange = vi.fn();
    const onBoundsChange = vi.fn();
    render(
      <Map
        defaultCenter={[28.6139, 77.209]}
        defaultZoom={5}
        onViewChange={onViewChange}
        onBoundsChange={onBoundsChange}
      />,
    );

    const region = screen.getByRole("region", { name: "Interactive map" });
    expect(region.getAttribute("data-zoom")).toBe("5");
    expect(onBoundsChange).toHaveBeenCalled();

    const firstBounds = onBoundsChange.mock.calls[0][0];
    expect(firstBounds.north).toBeGreaterThan(firstBounds.south);
    expect(firstBounds.east).toBeGreaterThan(firstBounds.west);

    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(region.getAttribute("data-zoom")).toBe("6");
    expect(onViewChange).toHaveBeenLastCalledWith({
      center: [expect.closeTo(28.6139, 4), expect.closeTo(77.209, 4)],
      zoom: 6,
    });

    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    expect(region.getAttribute("data-zoom")).toBe("5");
  });

  it("renders markers (pin and circle), opens popup on click, and triggers onMarkerClick", () => {
    const onMarkerClick = vi.fn();
    const markers = [
      {
        id: "patna",
        lat: 25.5941,
        lng: 85.1376,
        label: "Patna",
        description: "Bihar capital",
      },
      {
        id: "delhi",
        lat: 28.6139,
        lng: 77.209,
        label: "New Delhi",
        variant: "circle" as const,
      },
    ];

    render(
      <Map
        defaultCenter={[27, 81]}
        defaultZoom={5}
        markers={markers}
        polylines={[
          {
            id: "route",
            points: [
              [25.5941, 85.1376],
              [28.6139, 77.209],
            ],
            label: "Patna to Delhi",
          },
        ]}
        onMarkerClick={onMarkerClick}
      />,
    );

    const patnaBtn = screen.getByRole("button", { name: "Patna" });
    fireEvent.click(patnaBtn);
    expect(onMarkerClick).toHaveBeenCalledWith(markers[0], 0);
    expect(screen.getByRole("dialog", { name: "Patna" })).toBeTruthy();
    expect(screen.getByText("Bihar capital")).toBeTruthy();

    const delhiBtn = screen.getByRole("button", { name: "New Delhi" });
    expect(delhiBtn.className).toContain("dx-map__marker--circle");
  });

  it("renders WKT/GeoJSON polygons, radius circles, and fits bounds automatically", () => {
    const onPolygonClick = vi.fn();
    const onCircleClick = vi.fn();

    const bounds = computeBounds({
      polygons: [{ geometry: BENGALURU_WKT }],
      circles: [{ lat: 12.9716, lng: 77.5946, radiusM: 5000 }],
    });
    expect(bounds).not.toBeNull();
    const fitted = fitBoundsToViewport(bounds!, 640, 400);
    expect(fitted.zoom).toBeGreaterThanOrEqual(9);
    expect(fitted.zoom).toBeLessThanOrEqual(13);

    const { container } = render(
      <Map
        fitBounds
        width={640}
        height={400}
        polygons={[
          {
            id: "blr-zone",
            geometry: BENGALURU_WKT,
            label: "Bengaluru Central Zone",
            description: "Zone coverage polygon",
          },
        ]}
        circles={[
          {
            id: "nearby-5k",
            lat: 12.9716,
            lng: 77.5946,
            radiusM: 5000,
            label: "5 km nearby radius",
          },
        ]}
        onPolygonClick={onPolygonClick}
        onCircleClick={onCircleClick}
      />,
    );

    const polyEl = container.querySelector("path.dx-map__polygon");
    expect(polyEl).not.toBeNull();
    fireEvent.click(polyEl!);
    expect(onPolygonClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog", { name: "Bengaluru Central Zone" })).toBeTruthy();

    const circleEl = container.querySelector("circle.dx-map__circle");
    expect(circleEl).not.toBeNull();
    expect(Number(circleEl?.getAttribute("r"))).toBeGreaterThan(0);
    fireEvent.click(circleEl!);
    expect(onCircleClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog", { name: "5 km nearby radius" })).toBeTruthy();
  });
});
