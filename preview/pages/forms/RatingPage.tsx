import { useState } from "react";
import {
  Breadcrumb,
  Card,
  FormField,
  Rating,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus into the active star in the rating group." },
  { key: "Shift + Tab", action: "Move focus out of the rating group." },
  { key: "ArrowRight / ArrowUp", action: "Select the next star." },
  { key: "ArrowLeft / ArrowDown", action: "Select the previous star." },
  { key: "Home", action: "Select the first star." },
  { key: "End", action: "Select the last star." },
  { key: "Space / Enter", action: "Activate the focused star or clear button." },
];

export function RatingPage() {
  const [score, setScore] = useState(4);
  const [eventScore, setEventScore] = useState(3);
  const [events, setEvents] = useState<string[]>([]);
  const [tenStar, setTenStar] = useState(7);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Rating", icon: "star" },
              ]}
            />
            <Text as="h1" variant="h2">
              Rating
            </Text>
            <Text variant="body2" muted>
              Star-based radiogroup input with optional clear button, configurable star count, custom ARIA labels, and roving-tabindex keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="bind-value"
              title="Bind Value & Cancel"
              description="Bind value and onChange, and enable cancel for a clear button with custom ARIA labels."
            >
              <FormField label={`Score: ${score}/5`}>
                <Rating
                  value={score}
                  onChange={setScore}
                  cancel
                  ariaLabel="Service quality rating"
                  clearAriaLabel="Reset service rating"
                  rateAriaLabel={(star, total) => `Rate ${star} out of ${total}`}
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="events"
              title="Value & Change Event"
              description="React to selections and clears via onChange."
            >
              <Stack gap={16}>
                <FormField label="Satisfaction" helperText={`Current rating: ${eventScore} / 5`}>
                  <Rating
                    value={eventScore}
                    cancel
                    ariaLabel="Satisfaction rating"
                    onChange={(v) => {
                      setEventScore(v);
                      logEvent(`onChange -> ${v}`);
                    }}
                  />
                </FormField>
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Event Log
                      </Text>
                      {events.map((msg, i) => (
                        <Text key={`${msg}-${i}`} variant="caption" muted>
                          {msg}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="stars"
              title="Number of Stars"
              description="Customize the scale with the stars prop (defaults to 5)."
            >
              <FormField label={`10-Star Scale (${tenStar}/10)`}>
                <Rating
                  value={tenStar}
                  stars={10}
                  onChange={setTenStar}
                  ariaLabel="Ten-star rating"
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="states"
              title="Disabled & Read-Only"
              description="Disable interaction completely or display a static score with readOnly."
            >
              <Stack orientation="horizontal" gap={32} wrap>
                <FormField label="Disabled">
                  <Rating value={3} disabled cancel ariaLabel="Disabled rating" />
                </FormField>
                <FormField label="Read-only">
                  <Rating value={4} readOnly ariaLabel="Read-only rating" />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Roving-tabindex keyboard support matching Radzen Blazor Rating, plus Home and End shortcuts."
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Key</TableHeaderCell>
                    <TableHeaderCell>Action</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KEYBOARD_SHORTCUTS.map((row) => (
                    <TableRow key={row.key}>
                      <TableCell>
                        <code>{row.key}</code>
                      </TableCell>
                      <TableCell>{row.action}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
            { id: "bind-value", label: "Bind Value & Cancel" },
            { id: "events", label: "Value & Change Event" },
            { id: "stars", label: "Number of Stars" },
            { id: "states", label: "Disabled & Read-Only" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
