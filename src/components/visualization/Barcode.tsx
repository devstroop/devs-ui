import type { HTMLAttributes } from "react";

export type BarcodeFormat =
  | "CODE39"
  | "CODE128B"
  | "EAN13"
  | "EAN8"
  | "UPCA"
  | "ITF"
  | "CODABAR"
  | "POSTNET"
  | "RM4SCC"
  | "PHARMACODE"
  | "ISBN"
  | "ISSN"
  | "MSI"
  | "TELEPEN";

export interface BarcodeProps extends HTMLAttributes<HTMLDivElement> {
  /** Text or digits to encode. */
  value: string;
  /** Symbology format. Default: `"CODE128B"`. */
  format?: BarcodeFormat;
  /** Height of the barcode bars in pixels. Default: `64`. */
  height?: number;
  /** Width of a narrow module bar in pixels. Default: `2`. */
  moduleWidth?: number;
  /** Bar fill color (CSS color or token). Default: `var(--dx-ink-primary)`. */
  barColor?: string;
  /** Background color (CSS color or token). Default: `var(--dx-surface-card)`. */
  background?: string;
  /** Quiet zone padding on left and right edges in modules. Default: `8`. */
  quietZone?: number;
  /** Display the human-readable encoded value underneath. Default: `true`. */
  showValue?: boolean;
  /** Accessible label override. */
  label?: string;
}

interface BarRect {
  x: number;
  width: number;
  /** Optional height multiplier for guard bars (default 1). */
  guard?: boolean;
  /** Optional vertical offset ratio (0..1) relative to barcode height (used by POSTNET/RM4SCC). */
  yRatio?: number;
  /** Optional height ratio (0..1) relative to barcode height (used by POSTNET/RM4SCC). */
  hRatio?: number;
}

/** Code 39 patterns: 9 elements (bar, space alternating), n=narrow(1), w=wide(3). */
const CODE39_PATTERNS: Record<string, string> = {
  "0": "nnnwwnwnn",
  "1": "wnnwnnnnw",
  "2": "nnwwnnnnw",
  "3": "wnwwnnnnn",
  "4": "nnnwwnnnw",
  "5": "wnnwwnnnn",
  "6": "nnwwwnnnn",
  "7": "nnnwnnwnw",
  "8": "wnnwnnwnn",
  "9": "nnwwnnwnn",
  A: "wnnnnwnnw",
  B: "nnwnnwnnw",
  C: "wnwnnwnnn",
  D: "nnnnwwnnw",
  E: "wnnnwwnnn",
  F: "nnwnwwnnn",
  G: "nnnnnwwnw",
  H: "wnnnnwwnn",
  I: "nnwnnwwnn",
  J: "nnnnwwwnn",
  K: "wnnnnnnww",
  L: "nnwnnnnww",
  M: "wnwnnnnwn",
  N: "nnnnwnnww",
  O: "wnnnwnnwn",
  P: "nnwnwnnwn",
  Q: "nnnnnnwww",
  R: "wnnnnnwwn",
  S: "nnwnnnwwn",
  T: "nnnnwnwwn",
  U: "wwnnnnnnw",
  V: "nwwnnnnnw",
  W: "wwwnnnnnn",
  X: "nwnnwnnnw",
  Y: "wwnnwnnnn",
  Z: "nwwnwnnnn",
  "-": "nwnnnnwnw",
  ".": "wwnnnnwnn",
  " ": "nwwnnnwnn",
  $: "nwnwnwnnn",
  "/": "nwnwnnnwn",
  "+": "nwnnnwnwn",
  "%": "nnnwnwnwn",
  "*": "nwnnwnwnn",
};

/** Code 128 module width strings (bar/space alternating, sum = 11 except stop = 13). */
const CODE128_PATTERNS: readonly string[] = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112",
];

// EAN/UPC binary tables (7 modules each)
const EAN_L = [
  "0001101", "0011001", "0010011", "0111101", "0100011",
  "0110001", "0101111", "0111011", "0110111", "0001011",
];
const EAN_G = [
  "0100111", "0110011", "0011011", "0100001", "0011101",
  "0111001", "0000101", "0010001", "0001001", "0010111",
];
const EAN_R = [
  "1110010", "1100110", "1101100", "1000010", "1011100",
  "1001110", "1010000", "1000100", "1001000", "1110100",
];
const EAN13_PARITY = [
  "LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG",
  "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL",
];

// Interleaved 2 of 5 (n=narrow(1), w=wide(2.5))
const ITF_PATTERNS = [
  "nnwwn", "wnnnw", "nwnnw", "wwnnn", "nnwnw",
  "wnwnn", "nwwnn", "nnnww", "wnnwn", "nwnwn",
];

// Codabar (7 elements: bar/space alternating, n=1, w=2.5)
const CODABAR_PATTERNS: Record<string, string> = {
  "0": "nnnnnww", "1": "nnnnwwn", "2": "nnnwnnw", "3": "wwnnnnn",
  "4": "nnwnnwn", "5": "wnnnnwn", "6": "nwnnnnw", "7": "nwnnwnn",
  "8": "nwwnnnn", "9": "wnnwnnn", "-": "nnnwwnn", "$": "nnwwnnn",
  ":": "wnnnwnw", "/": "wnwnnnw", ".": "wnwnwnn", "+": "nnwnwnw",
  A: "nnwwnwn", B: "nwnwnnw", C: "nnnwnww", D: "nnnwwwn",
};

function pushBinaryBits(bars: BarRect[], bits: string, startX: number, guard = false): number {
  let x = startX;
  let i = 0;
  while (i < bits.length) {
    if (bits[i] === "1") {
      const begin = i;
      while (i < bits.length && bits[i] === "1") i += 1;
      bars.push({ x: x + begin, width: i - begin, guard });
    } else {
      i += 1;
    }
  }
  return startX + bits.length;
}

function eanCheckDigit(digits: string): number {
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    const d = Number(digits[digits.length - 1 - i]);
    sum += d * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

function encodeEAN13(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const digits = value.replace(/\D/g, "").padStart(12, "0").slice(0, 12);
  const check = eanCheckDigit(digits);
  const full = `${digits}${check}`;
  const parity = EAN13_PARITY[Number(full[0])];
  const bars: BarRect[] = [];
  let cursor = pushBinaryBits(bars, "101", 0, true);
  for (let i = 1; i <= 6; i += 1) {
    const d = Number(full[i]);
    const pat = parity[i - 1] === "L" ? EAN_L[d] : EAN_G[d];
    cursor = pushBinaryBits(bars, pat, cursor);
  }
  cursor = pushBinaryBits(bars, "01010", cursor, true);
  for (let i = 7; i <= 12; i += 1) {
    cursor = pushBinaryBits(bars, EAN_R[Number(full[i])], cursor);
  }
  cursor = pushBinaryBits(bars, "101", cursor, true);
  return { bars, totalWidth: cursor, display: full };
}

function encodeEAN8(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const digits = value.replace(/\D/g, "").padStart(7, "0").slice(0, 7);
  const check = eanCheckDigit(digits);
  const full = `${digits}${check}`;
  const bars: BarRect[] = [];
  let cursor = pushBinaryBits(bars, "101", 0, true);
  for (let i = 0; i < 4; i += 1) {
    cursor = pushBinaryBits(bars, EAN_L[Number(full[i])], cursor);
  }
  cursor = pushBinaryBits(bars, "01010", cursor, true);
  for (let i = 4; i < 8; i += 1) {
    cursor = pushBinaryBits(bars, EAN_R[Number(full[i])], cursor);
  }
  cursor = pushBinaryBits(bars, "101", cursor, true);
  return { bars, totalWidth: cursor, display: full };
}

function encodeUPCA(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const digits = value.replace(/\D/g, "").padStart(11, "0").slice(0, 11);
  const check = eanCheckDigit(digits);
  const full = `${digits}${check}`;
  const bars: BarRect[] = [];
  let cursor = pushBinaryBits(bars, "101", 0, true);
  for (let i = 0; i < 6; i += 1) {
    cursor = pushBinaryBits(bars, EAN_L[Number(full[i])], cursor);
  }
  cursor = pushBinaryBits(bars, "01010", cursor, true);
  for (let i = 6; i < 12; i += 1) {
    cursor = pushBinaryBits(bars, EAN_R[Number(full[i])], cursor);
  }
  cursor = pushBinaryBits(bars, "101", cursor, true);
  return { bars, totalWidth: cursor, display: full };
}

function encodeITF(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 0) digits = "00";
  if (digits.length % 2 === 1) digits = `0${digits}`;
  const bars: BarRect[] = [];
  let cursor = 0;
  // Start pattern: nnnn
  for (let i = 0; i < 4; i += 1) {
    if (i % 2 === 0) bars.push({ x: cursor, width: 1 });
    cursor += 1;
  }
  // Interleaved digit pairs
  for (let i = 0; i < digits.length; i += 2) {
    const pBar = ITF_PATTERNS[Number(digits[i])];
    const pSpace = ITF_PATTERNS[Number(digits[i + 1])];
    for (let j = 0; j < 5; j += 1) {
      const bw = pBar[j] === "w" ? 2.5 : 1;
      bars.push({ x: cursor, width: bw });
      cursor += bw;
      cursor += pSpace[j] === "w" ? 2.5 : 1;
    }
  }
  // Stop pattern: wnn
  bars.push({ x: cursor, width: 2.5 });
  cursor += 2.5 + 1;
  bars.push({ x: cursor, width: 1 });
  cursor += 1;
  return { bars, totalWidth: cursor, display: digits };
}

function encodeCodabar(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const clean = value.toUpperCase().replace(/[^0-9\-$:/.+ABCD]/g, "");
  const wrapped =
    /^[ABCD].*[ABCD]$/.test(clean) && clean.length >= 2 ? clean : `A${clean.replace(/[ABCD]/g, "")}B`;
  const bars: BarRect[] = [];
  let cursor = 0;
  for (let c = 0; c < wrapped.length; c += 1) {
    const pat = CODABAR_PATTERNS[wrapped[c]] ?? CODABAR_PATTERNS["0"];
    for (let i = 0; i < pat.length; i += 1) {
      const w = pat[i] === "w" ? 2.5 : 1;
      if (i % 2 === 0) bars.push({ x: cursor, width: w });
      cursor += w;
    }
    cursor += 1;
  }
  return { bars, totalWidth: cursor, display: wrapped };
}

function encodeCode39(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const sanitized = value.toUpperCase().replace(/[^0-9A-Z\- .$/+%]/g, "");
  const full = `*${sanitized}*`;
  const bars: BarRect[] = [];
  let cursor = 0;
  for (let c = 0; c < full.length; c += 1) {
    const pattern = CODE39_PATTERNS[full[c]] ?? CODE39_PATTERNS[" "];
    for (let i = 0; i < pattern.length; i += 1) {
      const w = pattern[i] === "w" ? 3 : 1;
      if (i % 2 === 0) bars.push({ x: cursor, width: w });
      cursor += w;
    }
    cursor += 1;
  }
  return { bars, totalWidth: cursor, display: sanitized };
}


// POSTNET: 5 bars per digit (1 = full height, 0 = half height)
const POSTNET_PATTERNS = [
  "11000", "00011", "00101", "00110", "01001",
  "01010", "01100", "10001", "10010", "10100",
];

function encodePostnet(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const digits = value.replace(/\D/g, "").slice(0, 11) || "00000";
  const sum = digits.split("").reduce((acc, ch) => acc + Number(ch), 0);
  const check = (10 - (sum % 10)) % 10;
  const full = `${digits}${check}`;
  const bars: BarRect[] = [];
  let cursor = 0;
  // Leading frame bar
  bars.push({ x: cursor, width: 1, yRatio: 0, hRatio: 1 });
  cursor += 2;
  for (const ch of full) {
    const pat = POSTNET_PATTERNS[Number(ch)] ?? POSTNET_PATTERNS[0];
    for (const bit of pat) {
      const isTall = bit === "1";
      bars.push({ x: cursor, width: 1, yRatio: isTall ? 0 : 0.55, hRatio: isTall ? 1 : 0.45 });
      cursor += 2;
    }
  }
  // Trailing frame bar
  bars.push({ x: cursor, width: 1, yRatio: 0, hRatio: 1 });
  cursor += 1;
  return { bars, totalWidth: cursor, display: full };
}

// RM4SCC 4-state bars: T=tracker, A=ascender, D=descender, F=full
const RM4SCC_TABLE: Record<string, string> = {
  "0": "TTFF", "1": "TDAF", "2": "TDFA", "3": "DTAF", "4": "DTFA", "5": "DDAA",
  "6": "TADF", "7": "TFTF", "8": "TFDA", "9": "DATF",
  A: "DADA", B: "DFTA", C: "TAFD", D: "TFAD", E: "TFFT", F: "DAAD",
  G: "DAFT", H: "DFAT", I: "ATDF", J: "ADTF", K: "ADDA", L: "FTTF",
  M: "FTDA", N: "FDTA", O: "ATFD", P: "ADAD", Q: "ADFT", R: "FTAD",
  S: "FTFT", T: "FDAT", U: "AADD", V: "AFTD", W: "AFDT", X: "FATD",
  Y: "FADT", Z: "FFTT",
};

function encodeRM4SCC(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const clean = value.toUpperCase().replace(/[^0-9A-Z]/g, "") || "BX11LT";
  const bars: BarRect[] = [];
  let cursor = 0;
  const pushState = (state: string) => {
    if (state === "F") bars.push({ x: cursor, width: 1, yRatio: 0, hRatio: 1 });
    else if (state === "A") bars.push({ x: cursor, width: 1, yRatio: 0, hRatio: 0.65 });
    else if (state === "D") bars.push({ x: cursor, width: 1, yRatio: 0.35, hRatio: 0.65 });
    else bars.push({ x: cursor, width: 1, yRatio: 0.35, hRatio: 0.3 });
    cursor += 2;
  };
  // Start bar (A)
  pushState("A");
  for (const ch of clean) {
    const pat = RM4SCC_TABLE[ch] ?? RM4SCC_TABLE["0"];
    for (const st of pat) pushState(st);
  }
  // Stop bar (F)
  pushState("F");
  return { bars, totalWidth: Math.max(1, cursor - 1), display: clean };
}

function encodePharmacode(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const parsed = Number.parseInt(value.replace(/\D/g, ""), 10);
  const num = Number.isFinite(parsed) ? Math.max(3, Math.min(131070, parsed)) : 1234;
  let n = num;
  const seq: number[] = [];
  while (n > 0) {
    if (n % 2 === 0) {
      seq.push(3); // thick bar
      n = (n - 2) / 2;
    } else {
      seq.push(1); // thin bar
      n = (n - 1) / 2;
    }
  }
  seq.reverse();
  const bars: BarRect[] = [];
  let cursor = 0;
  for (const w of seq) {
    bars.push({ x: cursor, width: w });
    cursor += w + 2;
  }
  return { bars, totalWidth: Math.max(1, cursor - 2), display: String(num) };
}

function encodeISBN(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const digits = value.replace(/\D/g, "");
  const normalized = digits.startsWith("978") || digits.startsWith("979")
    ? digits.padStart(12, "0").slice(0, 12)
    : `978${digits.slice(-9).padStart(9, "0")}`;
  return encodeEAN13(normalized);
}

function encodeISSN(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const digits = value.replace(/[^0-9]/g, "");
  const base7 = digits.slice(0, 7).padStart(7, "0");
  return encodeEAN13(`977${base7}00`);
}

function msiCheckDigit(digits: string): number {
  let evenStr = "";
  let oddSum = 0;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    const posFromRight = digits.length - 1 - i;
    if (posFromRight % 2 === 0) evenStr = digits[i] + evenStr;
    else oddSum += Number(digits[i]);
  }
  const doubled = String(Number(evenStr || "0") * 2);
  let sum = oddSum;
  for (const ch of doubled) sum += Number(ch);
  return (10 - (sum % 10)) % 10;
}

function encodeMSI(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const digits = value.replace(/\D/g, "") || "123456";
  const full = `${digits}${msiCheckDigit(digits)}`;
  let bits = "110"; // start
  for (const ch of full) {
    const bin = Number(ch).toString(2).padStart(4, "0");
    for (const b of bin) {
      bits += b === "1" ? "110" : "100";
    }
  }
  bits += "1001"; // stop
  const bars: BarRect[] = [];
  const totalWidth = pushBinaryBits(bars, bits, 0);
  return { bars, totalWidth, display: full };
}

function encodeTelepen(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const text = value || "123456";
  const bytes: number[] = [95]; // start '_'
  let sum = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i) & 0x7f;
    bytes.push(code);
    sum += code;
  }
  bytes.push((127 - (sum % 127)) % 127);
  bytes.push(122); // stop 'z'

  const bars: BarRect[] = [];
  let cursor = 0;
  for (const byte of bytes) {
    let val = byte;
    let parity = 0;
    const bits: number[] = [];
    for (let i = 0; i < 7; i += 1) {
      const bit = val & 1;
      bits.push(bit);
      parity ^= bit;
      val >>= 1;
    }
    bits.push(parity === 0 ? 1 : 0); // even parity
    for (const bit of bits) {
      const w = bit === 1 ? 1 : 2;
      bars.push({ x: cursor, width: w });
      cursor += w + 1;
    }
  }
  return { bars, totalWidth: Math.max(1, cursor - 1), display: text };
}

function encodeCode128B(value: string): { bars: BarRect[]; totalWidth: number; display: string } {
  const START_B = 104;
  const STOP = 106;
  const codes: number[] = [START_B];
  let checksum = START_B;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value.charCodeAt(i);
    const code = ch >= 32 && ch <= 126 ? ch - 32 : 0;
    codes.push(code);
    checksum += code * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(STOP);

  const bars: BarRect[] = [];
  let cursor = 0;
  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code] ?? CODE128_PATTERNS[0];
    for (let i = 0; i < pattern.length; i += 1) {
      const w = Number(pattern[i]);
      if (i % 2 === 0) bars.push({ x: cursor, width: w });
      cursor += w;
    }
  }
  return { bars, totalWidth: cursor, display: value };
}

export function Barcode({
  value,
  format = "CODE128B",
  height = 64,
  moduleWidth = 2,
  barColor = "var(--dx-ink-primary)",
  background = "var(--dx-surface-card)",
  quietZone = 8,
  showValue = true,
  label,
  className = "",
  style,
  ...rest
}: BarcodeProps) {
  const safeValue = value ?? "";
  let encoded: { bars: BarRect[]; totalWidth: number; display: string };

  switch (format) {
    case "CODE39":
      encoded = encodeCode39(safeValue);
      break;
    case "EAN13":
      encoded = encodeEAN13(safeValue);
      break;
    case "EAN8":
      encoded = encodeEAN8(safeValue);
      break;
    case "UPCA":
      encoded = encodeUPCA(safeValue);
      break;
    case "ITF":
      encoded = encodeITF(safeValue);
      break;
    case "CODABAR":
      encoded = encodeCodabar(safeValue);
      break;
    case "POSTNET":
      encoded = encodePostnet(safeValue);
      break;
    case "RM4SCC":
      encoded = encodeRM4SCC(safeValue);
      break;
    case "PHARMACODE":
      encoded = encodePharmacode(safeValue);
      break;
    case "ISBN":
      encoded = encodeISBN(safeValue);
      break;
    case "ISSN":
      encoded = encodeISSN(safeValue);
      break;
    case "MSI":
      encoded = encodeMSI(safeValue);
      break;
    case "TELEPEN":
      encoded = encodeTelepen(safeValue);
      break;
    default:
      encoded = encodeCode128B(safeValue);
      break;
  }

  const totalWidth = Math.max(1, (encoded.totalWidth + quietZone * 2) * moduleWidth);
  const textHeight = showValue ? 18 : 0;
  const totalHeight = height + textHeight;

  return (
    <div
      className={`dx-barcode ${className}`.trim()}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "100%",
        ...style,
      }}
      {...rest}
    >
      <svg
        width={totalWidth}
        height={totalHeight}
        viewBox={`0 0 ${totalWidth} ${totalHeight}`}
        style={{ maxWidth: "100%", height: "auto" }}
        role="img"
        aria-label={label ?? `Barcode ${format} ${encoded.display}`}
        className="dx-barcode__svg"
      >
        <rect x={0} y={0} width={totalWidth} height={totalHeight} fill={background} />
        {encoded.bars.map((bar, idx) => {
          const barY = bar.yRatio !== undefined ? bar.yRatio * height : 0;
          const barH =
            bar.hRatio !== undefined
              ? bar.hRatio * height
              : bar.guard && showValue
                ? height + 4
                : height;
          return (
            <rect
              key={idx}
              x={(bar.x + quietZone) * moduleWidth}
              y={barY}
              width={bar.width * moduleWidth}
              height={barH}
              fill={barColor}
            />
          );
        })}
        {showValue ? (
          <text
            x={totalWidth / 2}
            y={height + 14}
            textAnchor="middle"
            fill={barColor}
            fontSize={12}
            fontFamily="var(--dx-mono)"
          >
            {encoded.display}
          </text>
        ) : null}
      </svg>
    </div>
  );
}
