import { useState } from "react";
import { Breadcrumb, SpeechToTextButton, Stack, Text, TextArea } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SpeechToTextButtonPage({ onAction }: { onAction: (msg: string) => void }) {
  const [transcript, setTranscript] = useState("");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "AI", icon: "auto_awesome" },
            { label: "SpeechToTextButton", icon: "mic" },
          ]}
        />
        <Text as="h1" variant="h2">
          SpeechToTextButton
        </Text>
      </Stack>

      <DemoSection title="Web Speech API Dictation">
        <Stack gap={12} style={{ maxWidth: 480 }}>
          <Stack orientation="horizontal" gap={12} align="center">
            <SpeechToTextButton
              onTranscript={(text) => setTranscript(text)}
              onFinalTranscript={(text) => onAction(`Final transcript: ${text}`)}
              onError={(err) => onAction(`Speech error: ${err}`)}
            />
            <Text variant="caption" muted>
              Automatically disables in browsers without Web Speech API support.
            </Text>
          </Stack>
          <TextArea
            value={transcript}
            onChange={setTranscript}
            rows={3}
            placeholder="Spoken transcript appears here…"
            aria-label="Spoken transcript"
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
