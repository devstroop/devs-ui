import { useState } from "react";
import { Breadcrumb, CheckBox, Highlighter, Stack, Text, TextBox, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SAMPLE_TEXT =
  "Devs UI pairs semantic --ui-* tokens with accessible React primitives. Search terms like tokens, React, or UI highlight inline without losing surrounding typography.";

export function HighlighterPage() {
  const [query, setQuery] = useState("tokens");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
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

          <DemoSection id="interactive" title="Interactive Match">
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

          <DemoSection id="multiple-terms" title="Multiple Terms">
            <Text variant="body1">
              <Highlighter text={SAMPLE_TEXT} search={["Devstroop", "React", "tokens"]} />
            </Text>
          </DemoSection>
        </Stack>
      </div>
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "interactive", label: "Interactive Match" },
            { id: "multiple-terms", label: "Multiple Terms" },
          ]}
        />
      </aside>
    </div>
  );
}
