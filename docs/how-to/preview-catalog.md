# Add a Page to the Preview Catalog

The interactive preview app (`pnpm dev`) lives under `preview/` and exercises every component in both light and dark themes. Follow these steps when adding a new component or creating a dedicated preview page.

## 1. Create the preview page

Add a page file under `preview/pages/<category>/<ComponentName>Page.tsx`. Compose only `@devstroop/devs-ui` components and `--ui-*` tokens—do not add component overrides to `preview/preview.css`.

```tsx
// preview/pages/feedback/MyWidgetPage.tsx
import { Card, Stack, Text } from "../../../src";

export function MyWidgetPage({ onAction }: { onAction?: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Text as="h1" variant="h4">MyWidget</Text>
        <Text variant="body2" muted>
          Demonstrates default, compact, and dark-mode states.
        </Text>
      </Stack>
      <Card>
        <Text variant="body2">Add live interactive examples here.</Text>
      </Card>
    </Stack>
  );
}
```

If your page has multiple sections, include a sticky `Toc` pointing at `scrollContainer=".ui-body"` so readers can jump between examples.

## 2. Register the menu item and route in `preview/routes.tsx`

Open `preview/routes.tsx` and update two places:

1. Add an entry to the matching group in `RAW_PREVIEW_MENU`:

```tsx
{ key: "feedback/my-widget", label: "MyWidget", icon: "widgets" },
```

2. Add the matching route in `PREVIEW_ROUTES`:

```tsx
"feedback/my-widget": {
  key: "feedback/my-widget",
  title: "MyWidget",
  render: (onAction) => <MyWidgetPage onAction={onAction} />,
},
```

`attachRouteHrefs(RAW_PREVIEW_MENU)` automatically attaches `href: "/feedback/my-widget"`, and `preview/App.tsx` handles canonical URLs, browser history, and query flags:

- `?theme=dark` opens the page in dark mode.
- `?layout=empty` renders the page inside `EmptyLayout` without the sidebar (useful for screenshots or focused testing).

## 3. Verify locally

Run the dev server and check both light and dark themes, narrow viewports, and sidebar search:

```bash
pnpm dev
```

Before finishing, run the repository checks to ensure zero token violations and clean TypeScript compilation:

```bash
pnpm lint:tokens && pnpm typecheck
```
