import { useState } from "react";
import {
  Barcode,
  Breadcrumb,
  CheckBox,
  SelectBar,
  Slider,
  Stack,
  Text,
  TextBox,
  type BarcodeFormat,
} from "../../../src";

const DEFAULT_VALUES: Record<BarcodeFormat, string> = {
  CODE128B: "DEV-2026-042",
  CODE39: "DEVS-UI-39",
  EAN13: "590123412345",
  EAN8: "9638507",
  UPCA: "03600029145",
  ITF: "1234567890",
  CODABAR: "A12345-67B",
  POSTNET: "555551237",
  RM4SCC: "BX11LT1A",
  PHARMACODE: "1234",
  ISBN: "978030640615",
  ISSN: "20493630",
  MSI: "1234567",
  TELEPEN: "DEV-01",
};

export function BarcodePage() {
  const [format, setFormat] = useState<BarcodeFormat>("CODE128B");
  const [value, setValue] = useState(DEFAULT_VALUES.CODE128B);
  const [showValue, setShowValue] = useState(true);
  const [height, setHeight] = useState(64);

  const handleFormatChange = (next: string) => {
    const fmt = next as BarcodeFormat;
    setFormat(fmt);
    setValue(DEFAULT_VALUES[fmt]);
  };

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Barcode", icon: "barcode" },
          ]}
        />
        <Text as="h1" variant="h2">
          Barcode (14 Symbologies)
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={format}
          onChange={handleFormatChange}
          options={[
            { value: "CODE128B", label: "Code 128B" },
            { value: "CODE39", label: "Code 39" },
            { value: "EAN13", label: "EAN-13" },
            { value: "EAN8", label: "EAN-8" },
            { value: "UPCA", label: "UPC-A" },
            { value: "ITF", label: "ITF" },
            { value: "CODABAR", label: "Codabar" },
            { value: "POSTNET", label: "POSTNET" },
            { value: "RM4SCC", label: "RM4SCC" },
            { value: "PHARMACODE", label: "Pharmacode" },
            { value: "ISBN", label: "ISBN" },
            { value: "ISSN", label: "ISSN" },
            { value: "MSI", label: "MSI" },
            { value: "TELEPEN", label: "Telepen" },
          ]}
        />
        <div style={{ width: 200 }}>
          <TextBox value={value} onChange={setValue} aria-label="Barcode value" />
        </div>
        <CheckBox checked={showValue} onChange={setShowValue} label="Show value" />
        <div style={{ width: 140 }}>
          <Slider value={height} min={36} max={120} onChange={setHeight} aria-label="Bar height" />
        </div>
      </div>

      <div className="ui-preview-stage">
        <Barcode value={value} format={format} height={height} showValue={showValue} />
      </div>
    </Stack>
  );
}
