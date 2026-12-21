import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Barcode, type BarcodeFormat } from "./Barcode";

describe("Barcode", () => {
  it("renders CODE128B by default with visible value text", () => {
    render(<Barcode value="DEV-2026" />);
    const img = screen.getByRole("img", { name: /CODE128B DEV-2026/i });
    expect(img).toBeInTheDocument();
    expect(screen.getByText("DEV-2026")).toBeInTheDocument();
  });

  it("renders all supported symbologies without throwing", () => {
    const cases: Array<[BarcodeFormat, string]> = [
      ["CODE39", "ABC-123"],
      ["EAN13", "590123412345"],
      ["EAN8", "9638507"],
      ["UPCA", "03600029145"],
      ["ITF", "1234567890"],
      ["CODABAR", "A12345B"],
      ["POSTNET", "555551237"],
      ["RM4SCC", "BX11LT1A"],
      ["PHARMACODE", "1234"],
      ["ISBN", "978030640615"],
      ["ISSN", "20493630"],
      ["MSI", "1234567"],
      ["TELEPEN", "DEV-01"],
    ];
    for (const [format, value] of cases) {
      const { unmount } = render(<Barcode value={value} format={format} showValue={false} />);
      expect(screen.getByRole("img", { name: new RegExp(format, "i") })).toBeInTheDocument();
      unmount();
    }
  });

  it("computes the standard EAN-13 check digit", () => {
    render(<Barcode value="590123412345" format="EAN13" />);
    expect(screen.getByText("5901234123457")).toBeInTheDocument();
  });

  it("computes ISBN-13 and MSI check digits", () => {
    const { rerender } = render(<Barcode value="030640615" format="ISBN" />);
    expect(screen.getByText("9780306406157")).toBeInTheDocument();

    rerender(<Barcode value="80523" format="MSI" />);
    expect(screen.getByText("805234")).toBeInTheDocument();
  });
});
