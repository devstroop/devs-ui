import { Breadcrumb, SignaturePad, Stack, Text } from "../../../src";

export function SignaturePadPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "SignaturePad", icon: "draw" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          SignaturePad
        </Text>
      </Stack>
          <SignaturePad onChange={(url) => onAction(url ? "Signed" : "Cleared signature")} />
    </Stack>
  );
}
