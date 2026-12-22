import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_ATTRIBUTION = "© OpenStreetMap contributors";

const TILE_SIZE = 256;
const MAX_LAT = 85.05112878;
const EARTH_CIRCUMFERENCE_M = 40_075_016.686;
const DEFAULT_CENTER: [number, number] = [20, 0];

/** GeoJSON coordinate tuple as `[longitude, latitude]`. */
export type MapGeoJsonPosition = [number, number];

export interface MapGeoJsonPolygon {
  type: "Polygon";
  coordinates: MapGeoJsonPosition[][];
}

export interface MapGeoJsonMultiPolygon {
  type: "MultiPolygon";
  coordinates: MapGeoJsonPosition[][][];
}

export type MapGeoJsonGeometry = MapGeoJsonPolygon | MapGeoJsonMultiPolygon;

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface MapMarker {
  id?: string | number;
  lat: number;
  lng: number;
  label?: string;
  description?: string;
  color?: string;
  /** Override the map-level `markerVariant` for this marker. */
  variant?: "pin" | "circle";
}

export interface MapPolyline {
  id?: string | number;
  points: Array<[number, number]>;
  color?: string;
  strokeWidth?: number;
  dashArray?: string;
  label?: string;
}

export interface MapPolygon {
  id?: string | number;
  /** Outer ring (and optional holes) as GeoJSON `Polygon`/`MultiPolygon` or raw WKT string. */
  geometry: MapGeoJsonGeometry | string;
  label?: string;
  description?: string;
  color?: string;
  fillColor?: string;
  fillOpacity?: number;
  strokeWidth?: number;
  dashArray?: string;
}

export interface MapCircle {
  id?: string | number;
  lat: number;
  lng: number;
  /** Radius in meters. */
  radiusM: number;
  label?: string;
  description?: string;
  color?: string;
  fillColor?: string;
  fillOpacity?: number;
  strokeWidth?: number;
}

export interface MapViewChangeEvent {
  center: [number, number];
  zoom: number;
}

export interface MapBoundsChangeEvent extends MapBounds {
  center: [number, number];
  zoom: number;
}

export interface MapProps {
  /** Controlled map center as `[latitude, longitude]`. */
  center?: [number, number];
  /** Initial map center when uncontrolled. */
  defaultCenter?: [number, number];
  /** Controlled integer zoom level. */
  zoom?: number;
  /** Initial zoom level when uncontrolled. */
  defaultZoom?: number;
  /** Minimum allowed zoom level. */
  minZoom?: number;
  /** Maximum allowed zoom level. */
  maxZoom?: number;
  /** Container width (number in px or CSS length). */
  width?: number | string;
  /** Container height (number in px or CSS length). */
  height?: number | string;
  /** Pin or circle markers rendered on top of the map tiles. */
  markers?: MapMarker[];
  /** Default marker style across all markers. */
  markerVariant?: "pin" | "circle";
  /** Polyline routes rendered as an SVG overlay. */
  polylines?: MapPolyline[];
  /** GeoJSON or WKT Polygon / MultiPolygon overlays rendered in SVG with `evenodd` holes. */
  polygons?: MapPolygon[];
  /** Radius circles (in meters) rendered in SVG using Web Mercator latitude scaling. */
  circles?: MapCircle[];
  /** Automatically fit viewport bounds to all visible geometry on mount and geometry changes. */
  fitBounds?: boolean;
  /** Fractional padding applied around fitted bounds (e.g. `0.15` = 15% per side). */
  fitBoundsPadding?: number;
  /** Slippy tile URL template with `{z}`, `{x}`, and `{y}` placeholders. */
  tileUrlTemplate?: string;
  /** Attribution text displayed in the bottom-right corner. */
  attribution?: string;
  /** Show zoom in, zoom out, and reset view buttons. */
  showControls?: boolean;
  /** Enable pointer drag panning and mouse-wheel zooming. */
  interactive?: boolean;
  /** Accessible label for the map region. */
  label?: string;
  className?: string;
  style?: CSSProperties;
  /** Fired when the user pans, zooms, or resets the map view. */
  onViewChange?: (view: MapViewChangeEvent) => void;
  /** Fired when the visible viewport bounds change (mount, resize, pan, zoom). */
  onBoundsChange?: (event: MapBoundsChangeEvent) => void;
  /** Fired when a marker is clicked or activated via keyboard. */
  onMarkerClick?: (marker: MapMarker, index: number) => void;
  /** Fired when a polygon overlay is clicked. */
  onPolygonClick?: (polygon: MapPolygon, index: number) => void;
  /** Fired when a circle overlay is clicked. */
  onCircleClick?: (circle: MapCircle, index: number) => void;
  /** Fired when the map background is clicked (not dragged). */
  onMapClick?: (coords: [number, number]) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function clampLat(lat: number): number {
  return clamp(lat, -MAX_LAT, MAX_LAT);
}

function wrapLng(lng: number): number {
  const wrapped = ((((lng + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 && lng > 0 ? 180 : wrapped;
}

/** Projects `[lat, lng]` into Web Mercator world pixel coordinates at `zoom`. */
export function latLngToWorldPx(lat: number, lng: number, zoom: number): [number, number] {
  const scale = TILE_SIZE * 2 ** zoom;
  const clampedLat = clampLat(lat);
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const x = ((lng + 180) / 360) * scale;
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return [x, y];
}

/** Converts Web Mercator world pixel coordinates at `zoom` back to `[lat, lng]`. */
export function worldPxToLatLng(x: number, y: number, zoom: number): [number, number] {
  const scale = TILE_SIZE * 2 ** zoom;
  const lng = wrapLng((x / scale) * 360 - 180);
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = clampLat((180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))));
  return [lat, lng];
}

/** Resolves meters per pixel at a given latitude and Web Mercator zoom level. */
export function metersPerPixel(lat: number, zoom: number): number {
  const cosLat = Math.cos((clampLat(lat) * Math.PI) / 180);
  return (EARTH_CIRCUMFERENCE_M * cosLat) / (TILE_SIZE * 2 ** zoom);
}

/** Resolves a slippy tile URL template for tile coordinates `(z, x, y)`. */
export function getTileUrl(template: string, z: number, x: number, y: number): string {
  return template
    .replace("{z}", String(z))
    .replace("{x}", String(x))
    .replace("{y}", String(y));
}

/**
 * Minimal pure-TS WKT parser for `POLYGON` and `MULTIPOLYGON` strings (EPSG:4326,
 * `lng lat` pairs). Returns a GeoJSON geometry or `null` if invalid.
 */
export function parseWktPolygon(wkt: string): MapGeoJsonGeometry | null {
  const trimmed = String(wkt).trim();
  const head = /^(MULTI)?POLYGON/i.exec(trimmed);
  if (!head) return null;

  const rest = trimmed.slice(head[0].length).trimStart();
  if (!rest.startsWith("(")) return null;
  const tokens = rest.match(/\(|\)|,|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g);
  if (!tokens) return null;

  let pos = 0;

  const readGroup = (): unknown[] | null => {
    if (tokens[pos] !== "(") return null;
    pos += 1;
    const items: unknown[] = [];
    while (pos < tokens.length && tokens[pos] !== ")") {
      const tok = tokens[pos];
      if (tok === "(") {
        const sub = readGroup();
        if (!sub) return null;
        items.push(sub);
      } else if (tok === ",") {
        pos += 1;
        continue;
      } else {
        const num = Number(tok);
        if (!Number.isFinite(num)) return null;
        items.push(num);
        pos += 1;
      }
    }
    if (tokens[pos] !== ")") return null;
    pos += 1;
    return items;
  };

  const toRing = (raw: unknown): MapGeoJsonPosition[] | null => {
    if (!Array.isArray(raw) || raw.length < 8 || raw.length % 2 !== 0) return null;
    const ring: MapGeoJsonPosition[] = [];
    for (let i = 0; i < raw.length; i += 2) {
      const lng = raw[i];
      const lat = raw[i + 1];
      if (typeof lng !== "number" || typeof lat !== "number" || !Number.isFinite(lng) || !Number.isFinite(lat)) {
        return null;
      }
      ring.push([lng, lat]);
    }
    return ring;
  };

  const root = readGroup();
  if (!root || pos !== tokens.length) return null;

  if (head[1]) {
    const polys: MapGeoJsonPosition[][][] = [];
    for (const polyRaw of root) {
      if (!Array.isArray(polyRaw) || polyRaw.length === 0) return null;
      const rings: MapGeoJsonPosition[][] = [];
      for (const ringRaw of polyRaw) {
        const ring = toRing(ringRaw);
        if (!ring) return null;
        rings.push(ring);
      }
      polys.push(rings);
    }
    return polys.length > 0 ? { type: "MultiPolygon", coordinates: polys } : null;
  }

  const rings: MapGeoJsonPosition[][] = [];
  for (const ringRaw of root) {
    const ring = toRing(ringRaw);
    if (!ring) return null;
    rings.push(ring);
  }
  return rings.length > 0 ? { type: "Polygon", coordinates: rings } : null;
}

/** Serializes a GeoJSON `Polygon` or `MultiPolygon` into WKT format. */
export function toWktPolygon(geometry: MapGeoJsonGeometry): string {
  const fmtRing = (ring: MapGeoJsonPosition[]) =>
    `(${ring.map(([lng, lat]) => `${lng} ${lat}`).join(", ")})`;

  if (geometry.type === "Polygon") {
    return `POLYGON(${geometry.coordinates.map(fmtRing).join(", ")})`;
  }
  const body = geometry.coordinates
    .map((poly) => `(${poly.map(fmtRing).join(", ")})`)
    .join(", ");
  return `MULTIPOLYGON(${body})`;
}

function normalizePolygonGeometry(input: MapGeoJsonGeometry | string): MapGeoJsonGeometry | null {
  if (typeof input === "string") return parseWktPolygon(input);
  if (input && (input.type === "Polygon" || input.type === "MultiPolygon")) return input;
  return null;
}

function forEachGeometryPoint(
  geometry: MapGeoJsonGeometry,
  cb: (lat: number, lng: number) => void,
) {
  if (geometry.type === "Polygon") {
    for (const ring of geometry.coordinates) {
      for (const [lng, lat] of ring) cb(lat, lng);
    }
    return;
  }
  for (const poly of geometry.coordinates) {
    for (const ring of poly) {
      for (const [lng, lat] of ring) cb(lat, lng);
    }
  }
}

/** Computes a bounding box enclosing all provided markers, polylines, polygons, and circles. */
export function computeBounds(layers: {
  markers?: MapMarker[];
  polylines?: MapPolyline[];
  polygons?: Array<{ geometry: MapGeoJsonGeometry | string }>;
  circles?: MapCircle[];
}): MapBounds | null {
  let north = -Infinity;
  let south = Infinity;
  let east = -Infinity;
  let west = Infinity;

  const extend = (lat: number, lng: number) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    north = Math.max(north, lat);
    south = Math.min(south, lat);
    east = Math.max(east, lng);
    west = Math.min(west, lng);
  };

  for (const m of layers.markers ?? []) extend(m.lat, m.lng);
  for (const line of layers.polylines ?? []) {
    for (const [lat, lng] of line.points) extend(lat, lng);
  }
  for (const poly of layers.polygons ?? []) {
    const geom = normalizePolygonGeometry(poly.geometry);
    if (geom) forEachGeometryPoint(geom, extend);
  }
  for (const c of layers.circles ?? []) {
    if (!Number.isFinite(c.radiusM) || c.radiusM <= 0) {
      extend(c.lat, c.lng);
      continue;
    }
    const latDelta = c.radiusM / 111_320;
    const cosLat = Math.max(0.01, Math.cos((clampLat(c.lat) * Math.PI) / 180));
    const lngDelta = c.radiusM / (111_320 * cosLat);
    extend(c.lat + latDelta, c.lng + lngDelta);
    extend(c.lat - latDelta, c.lng - lngDelta);
  }

  if (!Number.isFinite(north)) return null;
  return { north, south, east, west };
}

/** Picks the largest integer zoom level (within `minZoom`–`maxZoom`) fitting `bounds` inside a viewport. */
export function fitBoundsToViewport(
  bounds: MapBounds,
  viewportWidth: number,
  viewportHeight: number,
  options?: { minZoom?: number; maxZoom?: number; padding?: number },
): MapViewChangeEvent {
  const minZoom = options?.minZoom ?? 1;
  const maxZoom = options?.maxZoom ?? 18;
  const padding = clamp(options?.padding ?? 0.15, 0, 0.45);
  const center: [number, number] = [
    clampLat((bounds.north + bounds.south) / 2),
    wrapLng((bounds.east + bounds.west) / 2),
  ];

  // Single-point bounds: pick a sensible street/city zoom.
  if (Math.abs(bounds.north - bounds.south) < 1e-6 && Math.abs(bounds.east - bounds.west) < 1e-6) {
    return { center, zoom: clamp(14, minZoom, maxZoom) };
  }

  const usableW = Math.max(1, viewportWidth * (1 - padding * 2));
  const usableH = Math.max(1, viewportHeight * (1 - padding * 2));

  for (let z = maxZoom; z >= minZoom; z -= 1) {
    const [x1, y1] = latLngToWorldPx(bounds.north, bounds.west, z);
    const [x2, y2] = latLngToWorldPx(bounds.south, bounds.east, z);
    const spanX = Math.abs(x2 - x1);
    const spanY = Math.abs(y2 - y1);
    if (spanX <= usableW && spanY <= usableH) {
      return { center, zoom: z };
    }
  }
  return { center, zoom: minZoom };
}

function toNumericSize(value: number | string | undefined, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    if (value.trim().endsWith("px") && Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

interface ActivePopup {
  key: string;
  lat: number;
  lng: number;
  offsetY?: number;
  title?: string;
  description?: string;
  meta?: string;
}

/**
 * Zero-dependency slippy-tile Map component backed by OpenStreetMap tiles
 * with Web Mercator projection, drag panning, wheel zoom, markers (pin/circle),
 * polylines, GeoJSON/WKT polygons & multipolygons, radius circles, and bounds fitting.
 */
export function Map({
  center,
  defaultCenter = DEFAULT_CENTER,
  zoom,
  defaultZoom = 3,
  minZoom = 1,
  maxZoom = 18,
  width = "100%",
  height = 400,
  markers = [],
  markerVariant = "pin",
  polylines = [],
  polygons = [],
  circles = [],
  fitBounds = false,
  fitBoundsPadding = 0.15,
  tileUrlTemplate = OSM_TILE_URL,
  attribution = OSM_ATTRIBUTION,
  showControls = true,
  interactive = true,
  label = "Interactive map",
  className,
  style,
  onViewChange,
  onBoundsChange,
  onMarkerClick,
  onPolygonClick,
  onCircleClick,
  onMapClick,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startCenterPx: [number, number];
    moved: boolean;
  } | null>(null);
  const lastBoundsKeyRef = useRef<string>("");
  const lastFitKeyRef = useRef<string>("");

  const initialCenter = useMemo<[number, number]>(
    () => [clampLat(defaultCenter[0]), wrapLng(defaultCenter[1])],
    [defaultCenter],
  );
  const initialZoom = clamp(Math.round(defaultZoom), minZoom, maxZoom);

  const [internalCenter, setInternalCenter] = useState<[number, number]>(initialCenter);
  const [internalZoom, setInternalZoom] = useState<number>(initialZoom);
  const [isDragging, setIsDragging] = useState(false);
  const [activePopup, setActivePopup] = useState<ActivePopup | null>(null);
  const [viewport, setViewport] = useState<{ width: number; height: number }>(() => ({
    width: toNumericSize(width, 640),
    height: toNumericSize(height, 400),
  }));

  const currentCenter: [number, number] = center
    ? [clampLat(center[0]), wrapLng(center[1])]
    : internalCenter;
  const currentZoom = clamp(Math.round(zoom ?? internalZoom), minZoom, maxZoom);

  const parsedPolygons = useMemo(
    () =>
      polygons
        .map((poly, index) => ({
          poly,
          index,
          geometry: normalizePolygonGeometry(poly.geometry),
        }))
        .filter((entry): entry is { poly: MapPolygon; index: number; geometry: MapGeoJsonGeometry } => entry.geometry !== null),
    [polygons],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport({ width: rect.width, height: rect.height });
      }
    };

    updateSize();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const commitView = useCallback(
    (nextCenter: [number, number], nextZoom: number) => {
      const clampedCenter: [number, number] = [clampLat(nextCenter[0]), wrapLng(nextCenter[1])];
      const clampedZoom = clamp(Math.round(nextZoom), minZoom, maxZoom);
      if (!center) setInternalCenter(clampedCenter);
      if (zoom === undefined) setInternalZoom(clampedZoom);
      onViewChange?.({ center: clampedCenter, zoom: clampedZoom });
    },
    [center, zoom, minZoom, maxZoom, onViewChange],
  );

  const geometryBounds = useMemo(
    () => computeBounds({ markers, polylines, polygons, circles }),
    [markers, polylines, polygons, circles],
  );
  const fitKey = geometryBounds
    ? `${geometryBounds.north.toFixed(5)}:${geometryBounds.south.toFixed(5)}:${geometryBounds.east.toFixed(5)}:${geometryBounds.west.toFixed(5)}:${viewport.width}x${viewport.height}:${minZoom}:${maxZoom}:${fitBoundsPadding}`
    : "";

  useEffect(() => {
    if (!fitBounds || !geometryBounds || !fitKey) return;
    if (fitKey === lastFitKeyRef.current) return;
    lastFitKeyRef.current = fitKey;
    const fitted = fitBoundsToViewport(geometryBounds, viewport.width, viewport.height, {
      minZoom,
      maxZoom,
      padding: fitBoundsPadding,
    });
    commitView(fitted.center, fitted.zoom);
  }, [fitBounds, fitKey, geometryBounds, viewport.width, viewport.height, minZoom, maxZoom, fitBoundsPadding, commitView]);

  const centerWorldPx = useMemo(
    () => latLngToWorldPx(currentCenter[0], currentCenter[1], currentZoom),
    [currentCenter, currentZoom],
  );

  const topLeftWorldX = centerWorldPx[0] - viewport.width / 2;
  const topLeftWorldY = centerWorldPx[1] - viewport.height / 2;
  const maxTileIndex = 2 ** currentZoom;

  useEffect(() => {
    if (!onBoundsChange) return;
    const [north, west] = worldPxToLatLng(topLeftWorldX, topLeftWorldY, currentZoom);
    const [south, east] = worldPxToLatLng(
      topLeftWorldX + viewport.width,
      topLeftWorldY + viewport.height,
      currentZoom,
    );
    const key = `${north.toFixed(4)}:${south.toFixed(4)}:${east.toFixed(4)}:${west.toFixed(4)}:${currentZoom}`;
    if (key === lastBoundsKeyRef.current) return;
    lastBoundsKeyRef.current = key;
    onBoundsChange({ north, south, east, west, center: currentCenter, zoom: currentZoom });
  }, [onBoundsChange, topLeftWorldX, topLeftWorldY, viewport.width, viewport.height, currentZoom, currentCenter]);

  const tiles = useMemo(() => {
    const minTileX = Math.floor(topLeftWorldX / TILE_SIZE);
    const maxTileX = Math.floor((topLeftWorldX + viewport.width) / TILE_SIZE);
    const minTileY = Math.max(0, Math.floor(topLeftWorldY / TILE_SIZE));
    const maxTileY = Math.min(
      maxTileIndex - 1,
      Math.floor((topLeftWorldY + viewport.height) / TILE_SIZE),
    );

    const list: Array<{
      key: string;
      url: string;
      left: number;
      top: number;
    }> = [];

    for (let ty = minTileY; ty <= maxTileY; ty += 1) {
      for (let tx = minTileX; tx <= maxTileX; tx += 1) {
        const wrappedX = ((tx % maxTileIndex) + maxTileIndex) % maxTileIndex;
        list.push({
          key: `${currentZoom}-${tx}-${ty}`,
          url: getTileUrl(tileUrlTemplate, currentZoom, wrappedX, ty),
          left: Math.round(tx * TILE_SIZE - topLeftWorldX),
          top: Math.round(ty * TILE_SIZE - topLeftWorldY),
        });
      }
    }
    return list;
  }, [currentZoom, maxTileIndex, tileUrlTemplate, topLeftWorldX, topLeftWorldY, viewport.height, viewport.width]);

  const projectPoint = useCallback(
    (lat: number, lng: number): [number, number] => {
      const [wx, wy] = latLngToWorldPx(lat, lng, currentZoom);
      return [wx - topLeftWorldX, wy - topLeftWorldY];
    },
    [currentZoom, topLeftWorldX, topLeftWorldY],
  );

  const buildPolygonPath = useCallback(
    (geometry: MapGeoJsonGeometry): string => {
      const parts: string[] = [];
      const pushRing = (ring: MapGeoJsonPosition[]) => {
        if (ring.length < 3) return;
        const cmds = ring.map(([lng, lat], idx) => {
          const [px, py] = projectPoint(lat, lng);
          return `${idx === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`;
        });
        parts.push(`${cmds.join(" ")} Z`);
      };

      if (geometry.type === "Polygon") {
        for (const ring of geometry.coordinates) pushRing(ring);
      } else {
        for (const poly of geometry.coordinates) {
          for (const ring of poly) pushRing(ring);
        }
      }
      return parts.join(" ");
    },
    [projectPoint],
  );

  const handleZoomIn = () => {
    if (currentZoom < maxZoom) commitView(currentCenter, currentZoom + 1);
  };

  const handleZoomOut = () => {
    if (currentZoom > minZoom) commitView(currentCenter, currentZoom - 1);
  };

  const handleReset = () => {
    if (geometryBounds && fitBounds) {
      const fitted = fitBoundsToViewport(geometryBounds, viewport.width, viewport.height, {
        minZoom,
        maxZoom,
        padding: fitBoundsPadding,
      });
      commitView(fitted.center, fitted.zoom);
      return;
    }
    const targetCenter = center ?? initialCenter;
    const targetZoom = zoom ?? initialZoom;
    commitView(targetCenter, targetZoom);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || e.button !== 0) return;
    if ((e.target as HTMLElement).closest(".dx-map__controls, .dx-map__marker, .dx-map__attribution, .dx-map__popup, .dx-map__interactive-shape")) {
      return;
    }
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startCenterPx: centerWorldPx,
      moved: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) >= 4) {
      drag.moved = true;
    }
    if (drag.moved) {
      const nextCenter = worldPxToLatLng(
        drag.startCenterPx[0] - dx,
        drag.startCenterPx[1] - dy,
        currentZoom,
      );
      commitView(nextCenter, currentZoom);
    }
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDragging(false);
  };

  const handleContainerClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(".dx-map__controls, .dx-map__marker, .dx-map__attribution, .dx-map__popup, .dx-map__interactive-shape")) {
      return;
    }
    setActivePopup(null);
    if (!onMapClick || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const coords = worldPxToLatLng(topLeftWorldX + clickX, topLeftWorldY + clickY, currentZoom);
    onMapClick(coords);
  };

  const lastWheelTsRef = useRef<number>(0);
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !interactive) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      if (now - lastWheelTsRef.current < 120) return;
      if (e.deltaY === 0) return;
      lastWheelTsRef.current = now;
      const delta = e.deltaY < 0 ? 1 : -1;
      const nextZoom = clamp(currentZoom + delta, minZoom, maxZoom);
      if (nextZoom !== currentZoom) {
        commitView(currentCenter, nextZoom);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [interactive, currentZoom, currentCenter, minZoom, maxZoom, commitView]);

  const togglePopup = (next: ActivePopup) => {
    if (!Number.isFinite(next.lat) || !Number.isFinite(next.lng)) {
      setActivePopup(null);
      return;
    }
    setActivePopup((prev) => (prev?.key === next.key ? null : next));
  };

  const handleMarkerActivate = (marker: MapMarker, index: number, key: string) => {
    if (marker.label || marker.description) {
      togglePopup({
        key: `marker-${key}`,
        lat: marker.lat,
        lng: marker.lng,
        offsetY: (marker.variant ?? markerVariant) === "circle" ? -12 : -32,
        title: marker.label,
        description: marker.description,
        meta: `${marker.lat.toFixed(4)}, ${marker.lng.toFixed(4)}`,
      });
    }
    onMarkerClick?.(marker, index);
  };

  const handleMarkerKeyDown = (e: KeyboardEvent<HTMLButtonElement>, marker: MapMarker, index: number, key: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleMarkerActivate(marker, index, key);
    }
  };

  const containerStyle: CSSProperties = {
    width,
    height,
    ...style,
  };

  const isOsmDefault = tileUrlTemplate === OSM_TILE_URL;
  const hasOverlay = parsedPolygons.length > 0 || circles.length > 0 || polylines.length > 0;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={label}
      className={cx(
        "dx-map",
        interactive && "dx-map--interactive",
        isDragging && "dx-map--dragging",
        className,
      )}
      style={containerStyle}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onClick={handleContainerClick}
      data-zoom={currentZoom}
    >
      <div className="dx-map__tiles" aria-hidden="true">
        {tiles.map((tile) => (
          <img
            key={tile.key}
            src={tile.url}
            alt=""
            width={TILE_SIZE}
            height={TILE_SIZE}
            draggable={false}
            className="dx-map__tile"
            style={{ left: tile.left, top: tile.top }}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>

      {hasOverlay && (
        <svg
          className="dx-map__overlay"
          viewBox={`0 0 ${viewport.width} ${viewport.height}`}
          aria-hidden="false"
        >
          {parsedPolygons.map(({ poly, index, geometry }) => {
            const pathData = buildPolygonPath(geometry);
            if (!pathData) return null;
            const strokeColor = poly.color ?? "var(--dx-brand)";
            const fillColor = poly.fillColor ?? strokeColor;
            const interactiveShape = Boolean(poly.label || poly.description || onPolygonClick);
            const activatePolygon = () => {
              if (!interactiveShape) return;
              const bounds = computeBounds({ polygons: [poly] });
              if (bounds && (poly.label || poly.description)) {
                togglePopup({
                  key: `poly-${poly.id ?? index}`,
                  lat: (bounds.north + bounds.south) / 2,
                  lng: (bounds.east + bounds.west) / 2,
                  title: poly.label,
                  description: poly.description,
                  meta: geometry.type,
                });
              }
              onPolygonClick?.(poly, index);
            };
            return (
              <path
                key={poly.id ?? `poly-${index}`}
                d={pathData}
                fill={fillColor}
                fillOpacity={poly.fillOpacity ?? 0.16}
                fillRule="evenodd"
                stroke={strokeColor}
                strokeWidth={poly.strokeWidth ?? 2}
                strokeDasharray={poly.dashArray}
                strokeLinejoin="round"
                className={cx("dx-map__polygon", interactiveShape && "dx-map__interactive-shape")}
                role={interactiveShape ? "button" : undefined}
                tabIndex={interactiveShape ? 0 : undefined}
                aria-label={poly.label}
                onClick={(e) => {
                  if (!interactiveShape) return;
                  e.stopPropagation();
                  activatePolygon();
                }}
                onKeyDown={(e) => {
                  if (!interactiveShape) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    activatePolygon();
                  }
                }}
              >
                {poly.label && <title>{poly.label}</title>}
              </path>
            );
          })}

          {circles.map((circle, index) => {
            const [cxPx, cyPx] = projectPoint(circle.lat, circle.lng);
            const mpp = metersPerPixel(circle.lat, currentZoom);
            const radiusPx = mpp > 0 ? Math.max(0, circle.radiusM / mpp) : 0;
            const strokeColor = circle.color ?? "var(--dx-brand)";
            const fillColor = circle.fillColor ?? strokeColor;
            const interactiveShape = Boolean(circle.label || circle.description || onCircleClick);
            return (
              <circle
                key={circle.id ?? `circle-${index}`}
                cx={cxPx}
                cy={cyPx}
                r={radiusPx}
                fill={fillColor}
                fillOpacity={circle.fillOpacity ?? 0.14}
                stroke={strokeColor}
                strokeWidth={circle.strokeWidth ?? 2}
                className={cx("dx-map__circle", interactiveShape && "dx-map__interactive-shape")}
                aria-label={circle.label}
                onClick={(e) => {
                  if (!interactiveShape) return;
                  e.stopPropagation();
                  if (circle.label || circle.description) {
                    togglePopup({
                      key: `circle-${circle.id ?? index}`,
                      lat: circle.lat,
                      lng: circle.lng,
                      title: circle.label,
                      description: circle.description,
                      meta:
                        circle.radiusM >= 1000
                          ? `Radius ${(circle.radiusM / 1000).toFixed(1)} km`
                          : `Radius ${Math.round(circle.radiusM)} m`,
                    });
                  }
                  onCircleClick?.(circle, index);
                }}
              >
                {circle.label && <title>{circle.label}</title>}
              </circle>
            );
          })}

          {polylines.map((line, index) => {
            if (line.points.length < 2) return null;
            const pathData = line.points
              .map(([lat, lng], ptIdx) => {
                const [px, py] = projectPoint(lat, lng);
                return `${ptIdx === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`;
              })
              .join(" ");
            return (
              <path
                key={line.id ?? `line-${index}`}
                d={pathData}
                fill="none"
                stroke={line.color ?? "var(--dx-brand)"}
                strokeWidth={line.strokeWidth ?? 3}
                strokeDasharray={line.dashArray}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="dx-map__polyline"
              >
                {line.label && <title>{line.label}</title>}
              </path>
            );
          })}
        </svg>
      )}

      <div className="dx-map__markers">
        {markers.map((marker, index) => {
          const key = String(marker.id ?? `${index}-${marker.lat}-${marker.lng}`);
          const [x, y] = projectPoint(marker.lat, marker.lng);
          const markerColor = marker.color ?? "var(--dx-brand)";
          const variant = marker.variant ?? markerVariant;
          const isActive = activePopup?.key === `marker-${key}`;
          return (
            <button
              key={key}
              type="button"
              className={cx(
                "dx-map__marker",
                variant === "circle" && "dx-map__marker--circle",
                isActive && "dx-map__marker--active",
              )}
              style={{ left: x, top: y }}
              aria-label={marker.label ?? `Marker ${index + 1}`}
              title={marker.label}
              onClick={(e) => {
                e.stopPropagation();
                handleMarkerActivate(marker, index, key);
              }}
              onKeyDown={(e) => handleMarkerKeyDown(e, marker, index, key)}
            >
              {variant === "circle" ? (
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                  <circle
                    cx="10"
                    cy="10"
                    r="7"
                    fill={markerColor}
                    stroke="var(--dx-surface-card)"
                    strokeWidth="2.5"
                  />
                </svg>
              ) : (
                <svg width="24" height="32" viewBox="0 0 24 32" aria-hidden="true">
                  <path
                    d="M12 0C5.373 0 0 5.373 0 12c0 8.5 12 20 12 20s12-11.5 12-20C24 5.373 18.627 0 12 0z"
                    fill={markerColor}
                  />
                  <circle cx="12" cy="12" r="4.5" fill="var(--dx-surface-card)" />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {activePopup && (activePopup.title || activePopup.description) && (() => {
        if (!Number.isFinite(activePopup.lat) || !Number.isFinite(activePopup.lng)) return null;
        const [popupX, popupY] = projectPoint(activePopup.lat, activePopup.lng);
        if (!Number.isFinite(popupX) || !Number.isFinite(popupY)) return null;
        const adjustedY = popupY + (activePopup.offsetY ?? 0);
        return (
          <div
            role="dialog"
            aria-label={activePopup.title ?? "Feature details"}
            className="dx-map__popup"
            style={{
              left: clamp(popupX, 90, Math.max(90, viewport.width - 90)),
              top: Math.max(56, adjustedY - 6),
            }}
          >
            {activePopup.title && <div className="dx-map__popup-title">{activePopup.title}</div>}
            {activePopup.description && <div className="dx-map__popup-desc">{activePopup.description}</div>}
            {activePopup.meta && <div className="dx-map__popup-coords">{activePopup.meta}</div>}
          </div>
        );
      })()}

      {showControls && (
        <div className="dx-map__controls" role="group" aria-label="Map controls">
          <div className="dx-map__control-group">
            <button
              type="button"
              className="dx-map__control-btn"
              aria-label="Zoom in"
              disabled={currentZoom >= maxZoom}
              onClick={handleZoomIn}
            >
              +
            </button>
            <button
              type="button"
              className="dx-map__control-btn"
              aria-label="Zoom out"
              disabled={currentZoom <= minZoom}
              onClick={handleZoomOut}
            >
              −
            </button>
          </div>
          <button
            type="button"
            className="dx-map__control-btn dx-map__control-btn--reset"
            aria-label="Reset view"
            onClick={handleReset}
          >
            ⟲
          </button>
        </div>
      )}

      <div className="dx-map__attribution">
        {isOsmDefault ? (
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
          >
            {attribution}
          </a>
        ) : (
          <span>{attribution}</span>
        )}
      </div>
    </div>
  );
}
