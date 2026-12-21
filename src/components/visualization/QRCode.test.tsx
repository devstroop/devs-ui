import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QRCode, type QRCodeErrorCorrection } from "./QRCode";

describe("QRCode", () => {
  it("renders a crisp SVG QR code with accessible label", () => {
    const { container } = render(<QRCode value="DEVS-UI-QR-2026" label="Demo payload" />);
    const svg = screen.getByRole("img", { name: /QR code for Demo payload/i });
    expect(svg).toBeInTheDocument();
    expect(container.querySelectorAll("rect").length).toBeGreaterThan(50);
  });

  it("scales matrix size across versions and ECC levels up to version 6", () => {
    const levels: QRCodeErrorCorrection[] = ["L", "M", "Q", "H"];
    for (const level of levels) {
      const { unmount } = render(<QRCode value="DEVS-UI-ECC-CHECK" level={level} />);
      expect(screen.getByRole("img", { name: /DEVS-UI-ECC-CHECK/i })).toBeInTheDocument();
      unmount();
    }

    const longPayload =
      "devs-ui-visualization-qrcode-version-six-large-payload-testing-reed-solomon-interleaving-multi-block-0123456789-abcdefgh";
    render(<QRCode value={longPayload} level="L" />);
    const svg = screen.getByRole("img", { name: new RegExp(longPayload) });
    // Version 6 (41 modules) + 4-module quiet zone on each side = 49
    expect(svg.getAttribute("viewBox")).toBe("0 0 49 49");
  });
});
