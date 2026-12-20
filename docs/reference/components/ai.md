# AI Components

Conversational threads, prompt composers, and browser voice-input controls (`src/components/ai/`).

## `Chat`

Scrollable multi-role message thread (`user`, `assistant`, `system`) with typing indicator and optional inline message composer.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `messages` | `ChatMessage[]` | **Required.** Array of `{ id, role, author?, content, timestamp?, avatar? }`. |
| `onSend` | `(text: string) => void` | Enables the bottom composer bar and fires on submit. |
| `placeholder` | `string` | Composer input placeholder (default `"Type a message…"`). |
| `sendLabel` | `string` | Submit button label (default `"Send"`). |
| `loading` | `boolean` | Renders animated assistant typing indicator. |
| `disabled` | `boolean` | Disables composer input and submit button. |
| `emptyLabel` | `string` | Empty thread fallback copy. |
| `maxHeight` | `number \| string` | Scroll container max height (default `420`). |

## `AiPrompt`

Prompt composer with clickable suggestion chips, optional model selector, Enter-to-submit (`Shift+Enter` for newline), and Stop-generation control.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `onSubmit` | `(prompt: string, model?: string) => void` | **Required.** Invoked on form submit or `Enter`. |
| `value` | `string` | Controlled prompt value. |
| `onChange` | `(value: string) => void` | Fires when prompt text changes. |
| `onStop` | `() => void` | Renders a Stop button while `isGenerating` is true. |
| `suggestions` | `string[]` | Quick-fill suggestion chips rendered above the input box. |
| `models` | `string[]` | Optional model selector dropdown options. |
| `defaultModel` | `string` | Initial selected model. |
| `isGenerating` | `boolean` | Switches submit button to Stop (when `onStop` is provided) and disables editing. |
| `disabled` | `boolean` | Disables the composer. |

## `SpeechToTextButton`

Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) dictation toggle button with graceful fallback when unsupported.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `lang` | `string` | BCP-47 recognition language (default `"en-US"`). |
| `continuous` | `boolean` | Keeps listening across pauses when true. |
| `idleLabel` / `listeningLabel` | `string` | Accessible labels for idle and active states. |
| `onTranscript` | `(text: string, isFinal: boolean) => void` | Streams interim and final transcripts. |
| `onFinalTranscript` | `(text: string) => void` | Fires when a recognition result is finalized. |
| `onError` | `(error: string) => void` | Fires on Web Speech API recognition errors. |
