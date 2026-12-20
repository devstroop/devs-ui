import { useState } from "react";
import { AiPrompt, Breadcrumb, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function AiPromptPage({ onAction }: { onAction: (msg: string) => void }) {
  const [lastPrompt, setLastPrompt] = useState<string>("");
  const [generating, setGenerating] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "AI", icon: "auto_awesome" },
            { label: "AiPrompt", icon: "auto_fix_high" },
          ]}
        />
        <Text as="h1" variant="h2">
          AiPrompt
        </Text>
      </Stack>

      <DemoSection title="Prompt Composer with Suggestions & Model Picker" bare>
        <Stack gap={12}>
          <AiPrompt
            models={["gemini-2.5-pro", "gemini-2.5-flash"]}
            suggestions={[
              "Summarize last 24h edge errors",
              "Generate nginx rate-limit config",
              "Audit token contrast",
            ]}
            isGenerating={generating}
            onSubmit={(prompt, model) => {
              setLastPrompt(`[${model ?? "default"}] ${prompt}`);
              setGenerating(true);
              onAction(`Submitted prompt to ${model ?? "default"}`);
            }}
            onStop={() => {
              setGenerating(false);
              onAction("Stopped generation");
            }}
          />
          {lastPrompt ? (
            <Text variant="caption" muted>
              Last submission: {lastPrompt}
            </Text>
          ) : null}
        </Stack>
      </DemoSection>
    </Stack>
  );
}
