import { Avatar, type AvatarProps, type AvatarSize } from "./Avatar.js";

export interface GravatarProps extends Omit<AvatarProps, "initials" | "size"> {
  email?: string;
  fallback?: string;
  defaultImage?: string;
  size?: AvatarSize | number;
}

const GRAVATAR_SIZES: Record<AvatarSize, number> = {
  xs: 40,
  sm: 48,
  md: 64,
  lg: 88,
  xl: 112,
};

function md5(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = (((bytes.length + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j += 1) {
      M[j] = view.getUint32(offset + j * 4, true);
    }
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;
    for (let i = 0; i < 64; i += 1) {
      let F: number;
      let g: number;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const sum = (F + A + K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + ((sum << s[i]) | (sum >>> (32 - s[i])))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new DataView(new ArrayBuffer(16));
  out.setUint32(0, a0, true);
  out.setUint32(4, b0, true);
  out.setUint32(8, c0, true);
  out.setUint32(12, d0, true);
  return Array.from(new Uint8Array(out.buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function Gravatar({
  email = "",
  fallback,
  defaultImage = "retro",
  src,
  alt,
  size = "md",
  style,
  ...rest
}: GravatarProps) {
  const normalized = email.trim().toLowerCase();
  const isNumeric = typeof size === "number";
  const resolvedSize: AvatarSize = !isNumeric && size in GRAVATAR_SIZES ? size : "md";
  const pixelSize = isNumeric ? Math.max(16, Math.round(size * 2)) : GRAVATAR_SIZES[resolvedSize];
  const gravatarSrc =
    src ??
    (normalized
      ? `https://secure.gravatar.com/avatar/${md5(normalized)}?d=${encodeURIComponent(defaultImage)}&s=${pixelSize}`
      : undefined);

  const derivedInitials =
    fallback ??
    normalized
      .split("@")[0]
      ?.split(/[.\-_ ]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const mergedStyle = isNumeric
    ? { width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.4)), ...style }
    : style;

  return (
    <Avatar
      src={gravatarSrc}
      alt={alt ?? email}
      size={resolvedSize}
      initials={derivedInitials || "?"}
      style={mergedStyle}
      {...rest}
    />
  );
}
