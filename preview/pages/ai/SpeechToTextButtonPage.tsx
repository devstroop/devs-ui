import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Chat,
  SpeechToTextButton,
  Stack,
  Switch,
  Text,
  TextArea,
  Toc,
  type ChatMessage,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const LANG_OPTIONS = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "en-IN", label: "English (India)" },
  { value: "es-ES", label: "Spanish (ES)" },
  { value: "fr-FR", label: "French (FR)" },
  { value: "de-DE", label: "German (DE)" },
];

export function SpeechToTextButtonPage({ onAction }: { onAction: (msg: string) => void }) {
  const [transcript, setTranscript] = useState("");
  const [continuous, setContinuous] = useState(false);
  const [lang, setLang] = useState("en-US");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "v1",
      role: "assistant",
      author: "Assistant",
      timestamp: "Now",
      content: "Tap the microphone button in the composer below to dictate a message.",
    },
  ]);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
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

          <Stack gap={24}>
            <DemoSection
              id="dictation"
              title="Web Speech API Dictation"
              description="Configure language and continuous recognition mode; unsupported browsers automatically disable the button."
            >
              <Stack gap={12} style={{ maxWidth: 520 }}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <SpeechToTextButton
                    lang={lang}
                    continuous={continuous}
                    onTranscript={(text) => {
                      setErrorMsg(null);
                      setTranscript(text);
                    }}
                    onFinalTranscript={(text) => onAction(`Final transcript: ${text}`)}
                    onError={(err) => {
                      setErrorMsg(err);
                      onAction(`Speech error: ${err}`);
                    }}
                  />
                  <select
                    className="ui-datafilter__select ui-ai-prompt__model"
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    aria-label="Recognition language"
                  >
                    {LANG_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <Switch
                    checked={continuous}
                    onChange={setContinuous}
                    label="Continuous"
                  />
                </Stack>

                {errorMsg ? (
                  <Alert severity="danger" variant="flat" title={`Speech error: ${errorMsg}`} />
                ) : null}

                <TextArea
                  value={transcript}
                  onChange={setTranscript}
                  rows={3}
                  placeholder="Spoken transcript appears here…"
                  aria-label="Spoken transcript"
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="voice-chat"
              title="Voice-Enabled Chat Composer"
              description="Pass allowVoice on Chat to compose SpeechToTextButton directly inside the message composer."
              bare
            >
              <Chat
                title="Voice Assistant"
                allowVoice
                voiceLang={lang}
                messages={chatMessages}
                maxHeight={260}
                onSend={(text) =>
                  setChatMessages((prev) => [
                    ...prev,
                    { id: `u-${Date.now()}`, role: "user", author: "You", timestamp: "Now", content: text },
                    {
                      id: `a-${Date.now() + 1}`,
                      role: "assistant",
                      author: "Assistant",
                      timestamp: "Now",
                      content: `Heard (${lang}): "${text}"`,
                    },
                  ])
                }
              />
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "dictation", label: "Web Speech API Dictation" },
            { id: "voice-chat", label: "Voice-Enabled Chat" },
          ]}
        />
      </aside>
    </div>
  );
}
