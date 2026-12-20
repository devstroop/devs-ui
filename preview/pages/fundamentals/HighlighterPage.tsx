import { useState } from "react";
import { Breadcrumb, CheckBox, Highlighter, Stack, Text, TextBox } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SAMPLE_TEXT =
  "Devstroop UI pairs semantic --ui-* tokens with accessible React primitives. Search terms like tokens, React, or UI highlight inline without losing surrounding typography.";

export function HighlighterPage() {
  const [query, setQuery] = useState("tokens");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Fundamentals", icon: "format_shapes" },
            { label: "Highlighter", icon: "ink_highlighter" },
          ]}
        />
        <Text as="h1" variant="h2">
          Highlighter
        </Text>
      </Stack>

      <DemoSection title="Interactive Match">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={12} align="center" wrap>
            <TextBox
              value={query}
              onChange={setQuery}
              placeholder="Enter term(s)…"
              aria-label="Highlight query"
            />
            <CheckBox checked={caseSensitive} onChange={setCaseSensitive} label="Case sensitive" />
            <CheckBox checked={wholeWord} onChange={setWholeWord} label="Whole word" />
          </Stack>
          <Text variant="body1">
            <Highlighter
              text={SAMPLE_TEXT}
              search={query}
              caseSensitive={caseSensitive}
              wholeWord={wholeWord}
            />
          </Text>
        </Stack>
      </DemoSection>

      <DemoSection title="Multiple Terms">
        <Text variant="body1">
          <Highlighter text={SAMPLE_TEXT} search={["Devstroop", "React", "tokens"]} />
        </Text>
      </DemoSection>
    </Stack>
  );
}
