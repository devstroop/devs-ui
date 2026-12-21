import { useMemo, useState } from "react";
import {
  Breadcrumb,
  Button,
  CheckBox,
  Map as OsmMap,
  Row,
  Stack,
  Text,
  computeBounds,
  fitBoundsToViewport,
  type MapBoundsChangeEvent,
  type MapCircle,
  type MapMarker,
  type MapPolygon,
  type MapPolyline,
} from "../../../src";

const CITIES: Array<{ label: string; center: [number, number]; zoom: number }> = [
  { label: "World", center: [20, 0], zoom: 2 },
  { label: "India", center: [22.9734, 78.6569], zoom: 5 },
  { label: "Patna", center: [25.5941, 85.1376], zoom: 11 },
  { label: "Bengaluru Zone", center: [12.975, 77.575], zoom: 11 },
  { label: "London", center: [51.5072, -0.1276], zoom: 10 },
];

const MARKERS: MapMarker[] = [
  {
    id: "patna",
    lat: 25.5941,
    lng: 85.1376,
    label: "Patna",
    description: "Capital of Bihar",
    color: "var(--ui-series-1)",
  },
  {
    id: "delhi",
    lat: 28.6139,
    lng: 77.209,
    label: "New Delhi",
    description: "Capital of India",
    color: "var(--ui-series-2)",
  },
  {
    id: "mumbai",
    lat: 19.076,
    lng: 72.8777,
    label: "Mumbai",
    description: "Financial hub",
    color: "var(--ui-series-3)",
  },
  {
    id: "bengaluru",
    lat: 12.9716,
    lng: 77.5946,
    label: "Bengaluru",
    description: "Tech hub",
    color: "var(--ui-series-4)",
  },
];

const POLYLINES: MapPolyline[] = [
  {
    id: "india-corridor",
    points: [
      [25.5941, 85.1376],
      [28.6139, 77.209],
      [19.076, 72.8777],
      [12.9716, 77.5946],
    ],
    color: "var(--ui-brand)",
    strokeWidth: 3,
    dashArray: "6 4",
    label: "City route",
  },
];

const ZONE_POLYGONS: MapPolygon[] = [
  {
    id: "blr-central",
    geometry: "POLYGON((77.50 12.90, 77.65 12.90, 77.65 13.05, 77.50 13.05, 77.50 12.90))",
    label: "Bengaluru Central Zone",
    description: "WKT coverage polygon",
    color: "var(--ui-series-2)",
    fillOpacity: 0.18,
  },
];

const NEARBY_CIRCLES: MapCircle[] = [
  {
    id: "blr-5km",
    lat: 12.9716,
    lng: 77.5946,
    radiusM: 5000,
    label: "5 km nearby search",
    description: "Default 1km-server radius_m",
    color: "var(--ui-series-4)",
    fillOpacity: 0.14,
  },
];

export function MapPage() {
  const [center, setCenter] = useState<[number, number]>([22.9734, 78.6569]);
  const [zoom, setZoom] = useState(5);
  const [bounds, setBounds] = useState<MapBoundsChangeEvent | null>(null);
  const [showControls, setShowControls] = useState(true);
  const [interactive, setInteractive] = useState(true);
  const [showRoute, setShowRoute] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [circleMarkers, setCircleMarkers] = useState(false);
  const [status, setStatus] = useState("Drag to pan, scroll to zoom, or click a feature.");

  const allLayersBounds = useMemo(
    () =>
      computeBounds({
        markers: MARKERS,
        polylines: showRoute ? POLYLINES : [],
        polygons: showZones ? ZONE_POLYGONS : [],
        circles: showZones ? NEARBY_CIRCLES : [],
      }),
    [showRoute, showZones],
  );

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Map", icon: "map" },
          ]}
        />
        <Text as="h1" variant="h2">
          Map (OpenStreetMap)
        </Text>
      </Stack>

      <div
        className="ui-preview-toolbar"
        style={{ flexDirection: "column", alignItems: "flex-start", gap: 12 }}
      >
        <Row gap={8} style={{ flexWrap: "wrap" }}>
          {CITIES.map((city) => (
            <Button
              key={city.label}
              variant="outlined"
              size="sm"
              style={{ whiteSpace: "nowrap" }}
              onClick={() => {
                setCenter(city.center);
                setZoom(city.zoom);
                setStatus(`Moved to ${city.label} (zoom ${city.zoom})`);
              }}
            >
              {city.label}
            </Button>
          ))}
          <Button
            variant="filled"
            size="sm"
            style={{ whiteSpace: "nowrap" }}
            onClick={() => {
              if (!allLayersBounds) return;
              const fitted = fitBoundsToViewport(allLayersBounds, 800, 440, { padding: 0.15 });
              setCenter(fitted.center);
              setZoom(fitted.zoom);
              setStatus(`Fitted all geometry (zoom ${fitted.zoom})`);
            }}
          >
            Fit bounds
          </Button>
        </Row>
        <Row gap={20} style={{ flexWrap: "wrap", whiteSpace: "nowrap" }}>
          <CheckBox checked={showControls} onChange={setShowControls} label="Show controls" />
          <CheckBox checked={interactive} onChange={setInteractive} label="Interactive pan/zoom" />
          <CheckBox checked={showRoute} onChange={setShowRoute} label="Route polyline" />
          <CheckBox checked={showZones} onChange={setShowZones} label="WKT zone & 5km circle" />
          <CheckBox checked={circleMarkers} onChange={setCircleMarkers} label="Circle markers" />
        </Row>
      </div>

      <div className="ui-preview-stage">
        <Stack gap={8}>
          <OsmMap
            center={center}
            zoom={zoom}
            height={440}
            markers={MARKERS}
            markerVariant={circleMarkers ? "circle" : "pin"}
            polylines={showRoute ? POLYLINES : []}
            polygons={showZones ? ZONE_POLYGONS : []}
            circles={showZones ? NEARBY_CIRCLES : []}
            showControls={showControls}
            interactive={interactive}
            onViewChange={(view) => {
              setCenter(view.center);
              setZoom(view.zoom);
            }}
            onBoundsChange={setBounds}
            onMarkerClick={(marker) =>
              setStatus(
                `Selected ${marker.label ?? "marker"} (${marker.lat.toFixed(4)}, ${marker.lng.toFixed(4)})`,
              )
            }
            onPolygonClick={(poly) => setStatus(`Selected zone: ${poly.label ?? "Polygon"}`)}
            onCircleClick={(circle) =>
              setStatus(`Selected radius: ${circle.label ?? `${circle.radiusM}m`}`)
            }
            onMapClick={([lat, lng]) =>
              setStatus(`Clicked map at ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
            }
          />
          <Text variant="caption" muted>
            {status} · Center: {center[0].toFixed(4)}, {center[1].toFixed(4)} · Zoom: {zoom}
            {bounds
              ? ` · Bounds: [${bounds.south.toFixed(2)}, ${bounds.west.toFixed(2)}] → [${bounds.north.toFixed(2)}, ${bounds.east.toFixed(2)}]`
              : ""}
          </Text>
        </Stack>
      </div>
    </Stack>
  );
}
