import { useEffect, useRef, useState } from "react";
import {
  AiPrompt,
  Breadcrumb,
  Button,
  Icon,
  Stack,
  Text,
  Toc,
  type AiPromptRefinement,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const REFINEMENTS: AiPromptRefinement[] = [
  { id: "shorter", label: "Shorter", icon: "compress" },
  { id: "formal", label: "More formal", icon: "business_center" },
  { id: "bullets", label: "Bullet points", icon: "format_list_bulleted" },
  { id: "grammar", label: "Fix grammar", icon: "spellcheck" },
];

const INITIAL_CONTEXT =
  "Edge node ap-south-1b had a brief 12s TLS handshake spike at 08:42 UTC after an ACME cert reload. Traffic automatically failed over to ap-south-1a with zero dropped requests.";

export function AiPromptPage({ onAction }: { onAction: (msg: string) => void }) {
  const [context, setContext] = useState(INITIAL_CONTEXT);
  const [output, setOutput] = useState<string>("");
  const [lastPrompt, setLastPrompt] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stopGeneration = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setGenerating(false);
  };

  const runSimulated = (prompt: string, model?: string) => {
    stopGeneration();
    setLastPrompt(prompt);
    setGenerating(true);
    setOutput("");

    const fullText =
      prompt.toLowerCase().includes("bullet")
        ? `• Incident: 12s TLS handshake spike on ap-south-1b at 08:42 UTC\n• Cause: ACME certificate reload\n• Impact: Zero dropped requests (automatic failover to ap-south-1a)`
        : prompt.toLowerCase().includes("short")
          ? `Brief 12s TLS spike on ap-south-1b during cert reload; automatic failover kept error rate at 0%.`
          : `[${model ?? "default"}] Processed "${prompt}" against context: ${context.slice(0, 120)}${context.length > 120 ? "…" : ""}`;

    const words = fullText.split(" ");
    let idx = 0;
    timerRef.current = setInterval(() => {
      idx += 3;
      setOutput(words.slice(0, idx).join(" "));
      if (idx >= words.length) {
        stopGeneration();
      }
    }, 70);
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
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

          <Stack gap={24}>
            <DemoSection
              id="context-refinements"
              title="Context, Streaming Output, Refinements & Replace Text"
              description="Submit a prompt against editable context, stream output with Stop/Regenerate/Copy, refine with one-click chips, or replace the context with the generated text."
              bare
            >
              <AiPrompt
                models={["gemini-2.5-pro", "gemini-2.5-flash"]}
                context={context}
                onContextChange={setContext}
                contextLabel="Incident note (editable context)"
                suggestions={[
                  "Summarize into 1 sentence",
                  "Convert to bullet points",
                  "Draft customer status update",
                ]}
                allowVoice
                isGenerating={generating}
                output={output}
                refinements={REFINEMENTS}
                outputActions={
                  output ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="text"
                      disabled={generating}
                      onClick={() => {
                        setContext(output);
                        onAction("Replaced context with AI output");
                      }}
                    >
                      <Icon name="published_with_changes" size={14} />
                      Replace context
                    </Button>
                  ) : null
                }
                onSubmit={(prompt, model) => {
                  onAction(`Submitted prompt to ${model ?? "default"}`);
                  runSimulated(prompt, model);
                }}
                onRefine={(ref, model) => {
                  onAction(`Refined output: ${ref.label}`);
                  runSimulated(ref.label, model);
                }}
                onRegenerate={(model) => {
                  if (lastPrompt) {
                    onAction(`Regenerated with ${model ?? "default"}`);
                    runSimulated(lastPrompt, model);
                  }
                }}
                onCopy={() => onAction("Copied AI output to clipboard")}
                onStop={() => {
                  stopGeneration();
                  onAction("Stopped generation");
                }}
              />
            </DemoSection>

            <DemoSection
              id="auto-submit"
              title="Auto-Submit Suggestion Chips"
              description="Set autoSubmitSuggestions to fire onSubmit immediately when a chip is clicked."
              bare
            >
              <AiPrompt
                autoSubmitSuggestions
                placeholder="Ask a quick question…"
                suggestions={[
                  "Audit token contrast",
                  "Generate nginx rate-limit config",
                  "Summarize last 24h edge errors",
                ]}
                onSubmit={(prompt) => onAction(`Quick prompt: ${prompt}`)}
              />
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "context-refinements", label: "Context, Output & Refinements" },
            { id: "auto-submit", label: "Auto-Submit Suggestions" },
          ]}
        />
      </aside>
    </div>
  );
}
