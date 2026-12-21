import { useMemo, type HTMLAttributes } from "react";

export type QRCodeErrorCorrection = "L" | "M" | "Q" | "H";

export interface QRCodeProps extends HTMLAttributes<HTMLDivElement> {
  /** UTF-8 text to encode (supports up to 134 bytes at version 6, ECC level L). */
  value: string;
  /** Error correction level (`L`=7%, `M`=15%, `Q`=25%, `H`=30%). Default: `"L"`. */
  level?: QRCodeErrorCorrection;
  /** Rendered width and height in pixels. Default: `168`. */
  size?: number;
  /** Foreground module color (CSS color or token). Default: `var(--ui-ink-primary)`. */
  fgColor?: string;
  /** Background color (CSS color or token). Default: `var(--ui-surface-card)`. */
  bgColor?: string;
  /** Quiet zone margin in modules. Default: `4`. */
  margin?: number;
  /** Optional caption shown beneath the QR code. */
  label?: string;
}

// GF(256) tables with primitive polynomial 0x11d (QR standard)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecLen: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecLen; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEC(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const msg = [...data, ...new Array(ecLen).fill(0)];
  for (let i = 0; i < data.length; i += 1) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(data.length);
}

interface BlockGroup {
  count: number;
  dataCodewords: number;
  ecCodewords: number;
}

interface VersionECCSpec {
  version: number;
  size: number;
  alignment: number | null;
  totalData: number;
  groups: BlockGroup[];
}

// ISO/IEC 18004 specs for Versions 1–6 across ECC L/M/Q/H (byte mode, no version-info blocks needed)
const VERSION_SPECS: Record<QRCodeErrorCorrection, readonly VersionECCSpec[]> = {
  L: [
    { version: 1, size: 21, alignment: null, totalData: 19, groups: [{ count: 1, dataCodewords: 19, ecCodewords: 7 }] },
    { version: 2, size: 25, alignment: 18, totalData: 34, groups: [{ count: 1, dataCodewords: 34, ecCodewords: 10 }] },
    { version: 3, size: 29, alignment: 22, totalData: 55, groups: [{ count: 1, dataCodewords: 55, ecCodewords: 15 }] },
    { version: 4, size: 33, alignment: 26, totalData: 80, groups: [{ count: 1, dataCodewords: 80, ecCodewords: 20 }] },
    { version: 5, size: 37, alignment: 30, totalData: 108, groups: [{ count: 1, dataCodewords: 108, ecCodewords: 26 }] },
    { version: 6, size: 41, alignment: 34, totalData: 136, groups: [{ count: 2, dataCodewords: 68, ecCodewords: 18 }] },
  ],
  M: [
    { version: 1, size: 21, alignment: null, totalData: 16, groups: [{ count: 1, dataCodewords: 16, ecCodewords: 10 }] },
    { version: 2, size: 25, alignment: 18, totalData: 28, groups: [{ count: 1, dataCodewords: 28, ecCodewords: 16 }] },
    { version: 3, size: 29, alignment: 22, totalData: 44, groups: [{ count: 1, dataCodewords: 44, ecCodewords: 26 }] },
    { version: 4, size: 33, alignment: 26, totalData: 64, groups: [{ count: 2, dataCodewords: 32, ecCodewords: 18 }] },
    { version: 5, size: 37, alignment: 30, totalData: 86, groups: [{ count: 2, dataCodewords: 43, ecCodewords: 24 }] },
    { version: 6, size: 41, alignment: 34, totalData: 108, groups: [{ count: 4, dataCodewords: 27, ecCodewords: 16 }] },
  ],
  Q: [
    { version: 1, size: 21, alignment: null, totalData: 13, groups: [{ count: 1, dataCodewords: 13, ecCodewords: 13 }] },
    { version: 2, size: 25, alignment: 18, totalData: 22, groups: [{ count: 1, dataCodewords: 22, ecCodewords: 22 }] },
    { version: 3, size: 29, alignment: 22, totalData: 34, groups: [{ count: 2, dataCodewords: 17, ecCodewords: 18 }] },
    { version: 4, size: 33, alignment: 26, totalData: 48, groups: [{ count: 2, dataCodewords: 24, ecCodewords: 26 }] },
    {
      version: 5,
      size: 37,
      alignment: 30,
      totalData: 62,
      groups: [
        { count: 2, dataCodewords: 15, ecCodewords: 18 },
        { count: 2, dataCodewords: 16, ecCodewords: 18 },
      ],
    },
    { version: 6, size: 41, alignment: 34, totalData: 76, groups: [{ count: 4, dataCodewords: 19, ecCodewords: 24 }] },
  ],
  H: [
    { version: 1, size: 21, alignment: null, totalData: 9, groups: [{ count: 1, dataCodewords: 9, ecCodewords: 17 }] },
    { version: 2, size: 25, alignment: 18, totalData: 16, groups: [{ count: 1, dataCodewords: 16, ecCodewords: 28 }] },
    { version: 3, size: 29, alignment: 22, totalData: 26, groups: [{ count: 2, dataCodewords: 13, ecCodewords: 22 }] },
    { version: 4, size: 33, alignment: 26, totalData: 36, groups: [{ count: 4, dataCodewords: 9, ecCodewords: 16 }] },
    {
      version: 5,
      size: 37,
      alignment: 30,
      totalData: 46,
      groups: [
        { count: 2, dataCodewords: 11, ecCodewords: 22 },
        { count: 2, dataCodewords: 12, ecCodewords: 22 },
      ],
    },
    { version: 6, size: 41, alignment: 34, totalData: 60, groups: [{ count: 4, dataCodewords: 15, ecCodewords: 28 }] },
  ],
};

const ECC_INDICATOR: Record<QRCodeErrorCorrection, number> = {
  L: 0b01,
  M: 0b00,
  Q: 0b11,
  H: 0b10,
};

/** Compute BCH(15,5) format bits for given ECC level + Mask 0, XORed with 0x5412. */
function computeFormatBits(level: QRCodeErrorCorrection): number {
  const data = (ECC_INDICATOR[level] << 3) | 0; // mask 0
  let rem = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function encodeBytes(input: string): number[] {
  if (typeof TextEncoder !== "undefined") {
    return Array.from(new TextEncoder().encode(input));
  }
  return Array.from(input, (ch) => ch.charCodeAt(0) & 0xff);
}

interface QRMatrixResult {
  modules: boolean[][];
  truncated: boolean;
  maxBytes: number;
}

function buildQRMatrix(value: string, level: QRCodeErrorCorrection): QRMatrixResult {
  const bytes = encodeBytes(value);
  const candidates = VERSION_SPECS[level];
  const spec =
    candidates.find((v) => bytes.length + 2 <= v.totalData) ??
    candidates[candidates.length - 1];
  const maxBytes = spec.totalData - 2;
  const truncated = bytes.length > maxBytes;
  const payload = bytes.slice(0, maxBytes);

  // Bitstream: mode 0100 (byte), 8-bit length, payload, terminator, pad bytes
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  const maxBits = spec.totalData * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | (bits[i + j] ?? 0);
    data.push(byte);
  }
  let padToggle = true;
  while (data.length < spec.totalData) {
    data.push(padToggle ? 0xec : 0x11);
    padToggle = !padToggle;
  }

  // Split into RS blocks and interleave data + EC codewords
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let cursor = 0;
  for (const grp of spec.groups) {
    for (let b = 0; b < grp.count; b += 1) {
      const blk = data.slice(cursor, cursor + grp.dataCodewords);
      cursor += grp.dataCodewords;
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEC(blk, grp.ecCodewords));
    }
  }

  const interleaved: number[] = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  const maxEcLen = Math.max(...ecBlocks.map((b) => b.length));
  for (let i = 0; i < maxEcLen; i += 1) {
    for (const blk of ecBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }

  const fullBits: number[] = [];
  for (const b of interleaved) {
    for (let i = 7; i >= 0; i -= 1) fullBits.push((b >> i) & 1);
  }

  const n = spec.size;
  const modules: boolean[][] = Array.from({ length: n }, () => new Array(n).fill(false));
  const reserved: boolean[][] = Array.from({ length: n }, () => new Array(n).fill(false));

  const setModule = (r: number, c: number, dark: boolean, isFunc = false) => {
    if (r < 0 || c < 0 || r >= n || c >= n) return;
    modules[r][c] = dark;
    if (isFunc) reserved[r][c] = true;
  };

  // Finder patterns + separators
  const placeFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || c < 0 || r >= n || c >= n) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const isDark =
          inOuter &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setModule(r, c, isDark, true);
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Alignment pattern (version 2–6: single bottom-right pattern not overlapping finders)
  if (spec.alignment !== null) {
    const center = spec.alignment;
    for (let dr = -2; dr <= 2; dr += 1) {
      for (let dc = -2; dc <= 2; dc += 1) {
        const isDark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        setModule(center + dr, center + dc, isDark, true);
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i += 1) {
    if (!reserved[6][i]) setModule(6, i, i % 2 === 0, true);
    if (!reserved[i][6]) setModule(i, 6, i % 2 === 0, true);
  }

  // Dark module
  setModule(n - 8, 8, true, true);

  // Reserve format info cells
  for (let i = 0; i <= 8; i += 1) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8][n - 1 - i] = true;
    reserved[n - 1 - i][8] = true;
  }

  // Data placement (zig-zag upward/downward right-to-left) with Mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  let upward = true;
  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < n; step += 1) {
      const r = upward ? n - 1 - step : step;
      for (let offset = 0; offset < 2; offset += 1) {
        const c = col - offset;
        if (reserved[r][c]) continue;
        const bit = bitIdx < fullBits.length ? fullBits[bitIdx] : 0;
        bitIdx += 1;
        const masked = (r + c) % 2 === 0 ? bit ^ 1 : bit;
        modules[r][c] = masked === 1;
      }
    }
    upward = !upward;
  }

  // Write BCH(15,5) format info bits for ECC level + Mask 0
  const formatBits = computeFormatBits(level);
  const formatBit = (idx: number) => ((formatBits >> idx) & 1) === 1;
  for (let i = 0; i <= 5; i += 1) modules[8][i] = formatBit(14 - i);
  modules[8][7] = formatBit(8);
  modules[8][8] = formatBit(7);
  modules[7][8] = formatBit(6);
  for (let i = 0; i <= 5; i += 1) modules[5 - i][8] = formatBit(5 - i);

  for (let i = 0; i < 8; i += 1) modules[8][n - 1 - i] = formatBit(i);
  for (let i = 0; i < 7; i += 1) modules[n - 1 - i][8] = formatBit(14 - i);

  return { modules, truncated, maxBytes };
}

export function QRCode({
  value,
  level = "L",
  size = 168,
  fgColor = "var(--ui-ink-primary)",
  bgColor = "var(--ui-surface-card)",
  margin = 4,
  label,
  className = "",
  style,
  ...rest
}: QRCodeProps) {
  const { modules: matrix, truncated, maxBytes } = useMemo(
    () => buildQRMatrix(value ?? "", level),
    [value, level],
  );
  const modCount = matrix.length;
  const viewSize = modCount + margin * 2;

  const rects = useMemo(() => {
    const out: Array<{ x: number; y: number }> = [];
    for (let r = 0; r < modCount; r += 1) {
      for (let c = 0; c < modCount; c += 1) {
        if (matrix[r][c]) out.push({ x: c + margin, y: r + margin });
      }
    }
    return out;
  }, [matrix, modCount, margin]);

  const baseAriaLabel = label ? `QR code for ${label}` : `QR code for ${value}`;
  const ariaLabel = truncated
    ? `${baseAriaLabel} (truncated to ${maxBytes} bytes)`
    : baseAriaLabel;

  return (
    <div
      className={`ui-qrcode ${className}`.trim()}
      style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6, ...style }}
      {...rest}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label={ariaLabel}
        data-truncated={truncated ? "true" : undefined}
        className="ui-qrcode__svg"
      >
        <rect x={0} y={0} width={viewSize} height={viewSize} fill={bgColor} />
        {rects.map((pt, idx) => (
          <rect key={idx} x={pt.x} y={pt.y} width={1} height={1} fill={fgColor} />
        ))}
      </svg>
      {label ? <span className="ui-qrcode__label">{label}</span> : null}
    </div>
  );
}
