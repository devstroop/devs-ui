import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";
import { SpeechToTextButton } from "./SpeechToTextButton.js";

export type ChatRole = "user" | "assistant" | "system";
export type ChatMessageKind = "message" | "status" | "error";

export interface ChatAttachment {
  id: string;
  name: string;
  size?: number;
  type?: string;
  url?: string;
  file?: File;
}

export interface ChatCitation {
  id?: string;
  title: string;
  url?: string;
  snippet?: string;
}

export interface ChatToolCall {
  id: string;
  name: string;
  args?: Record<string, unknown> | string;
  status?: "pending" | "running" | "success" | "error";
  result?: ReactNode;
}

export interface ChatApproval {
  id?: string;
  label?: string;
  status?: "pending" | "approved" | "rejected";
  approveLabel?: string;
  rejectLabel?: string;
  onApprove?: () => void;
  onReject?: () => void;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  kind?: ChatMessageKind;
  author?: string;
  content: ReactNode;
  timestamp?: string;
  /** Optional date key (e.g. "2026-12-21" or "Today") used when `showDateSeparator` is enabled. */
  date?: string;
  avatar?: ReactNode;
  attachments?: ChatAttachment[];
  reasoning?: ReactNode;
  reasoningLabel?: string;
  citations?: ChatCitation[];
  toolCalls?: ChatToolCall[];
  approval?: ChatApproval;
}

export interface ChatProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  messages: ChatMessage[];
  onSend?: (text: string, attachments?: ChatAttachment[]) => void;
  onStop?: () => void;
  onClear?: () => void;
  title?: ReactNode;
  header?: ReactNode;
  inputHeader?: ReactNode;
  inputFooter?: ReactNode;
  usage?: ReactNode;
  renderMessageFooter?: (message: ChatMessage) => ReactNode;
  renderToolCall?: (toolCall: ChatToolCall, message: ChatMessage) => ReactNode;
  placeholder?: string;
  sendLabel?: string;
  stopLabel?: string;
  clearLabel?: string;
  showClearButton?: boolean;
  showAvatars?: boolean;
  showDateSeparator?: boolean;
  formatDateSeparator?: (date: string) => string;
  showScrollToBottom?: boolean;
  readOnly?: boolean;
  compact?: boolean;
  queueMessages?: boolean;
  allowAttachments?: boolean;
  accept?: string;
  maxAttachmentSize?: number;
  maxAttachments?: number;
  onAttachmentError?: (message: string) => void;
  allowVoice?: boolean;
  voiceLang?: string;
  loading?: boolean;
  disabled?: boolean;
  emptyLabel?: string;
  maxHeight?: number | string;
}

interface QueuedEntry {
  id: string;
  text: string;
  attachments: ChatAttachment[];
}

function formatBytes(bytes?: number): string {
  if (bytes === undefined || !Number.isFinite(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatToolArgs(args?: Record<string, unknown> | string): string {
  if (args === undefined) return "";
  if (typeof args === "string") return args;
  try {
    return JSON.stringify(args);
  } catch {
    return String(args);
  }
}

export function Chat({
  messages,
  onSend,
  onStop,
  onClear,
  title,
  header,
  inputHeader,
  inputFooter,
  usage,
  renderMessageFooter,
  renderToolCall,
  placeholder = "Type a message…",
  sendLabel = "Send",
  stopLabel = "Stop",
  clearLabel = "Clear",
  showClearButton = false,
  showAvatars = true,
  showDateSeparator = false,
  formatDateSeparator,
  showScrollToBottom = true,
  readOnly = false,
  compact = false,
  queueMessages = false,
  allowAttachments = false,
  accept,
  maxAttachmentSize,
  maxAttachments = 5,
  onAttachmentError,
  allowVoice = false,
  voiceLang = "en-US",
  loading = false,
  disabled = false,
  emptyLabel = "Start a conversation",
  maxHeight = 420,
  className = "",
  style,
  ...rest
}: ChatProps) {
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [queued, setQueued] = useState<QueuedEntry[]>([]);
  const [showJump, setShowJump] = useState(false);

  const messagesRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialRef = useRef(true);

  useEffect(() => {
    const container = messagesRef.current;
    if (!container) return;
    if (initialRef.current) {
      initialRef.current = false;
      container.scrollTop = container.scrollHeight;
      return;
    }
    const nearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 80;
    if (nearBottom) {
      container.scrollTop = container.scrollHeight;
      setShowJump(false);
    }
  }, [messages, loading]);

  const onSendRef = useRef(onSend);
  useEffect(() => {
    onSendRef.current = onSend;
  }, [onSend]);

  // Flush the next queued message whenever the composer is idle (!loading).
  useEffect(() => {
    const send = onSendRef.current;
    if (loading || queued.length === 0 || disabled || readOnly || !send) return;
    const [next, ...restQueue] = queued;
    setQueued(restQueue);
    if (next.attachments.length > 0) {
      send(next.text, next.attachments);
    } else {
      send(next.text);
    }
  }, [loading, queued, disabled, readOnly]);

  const handleScroll = () => {
    const container = messagesRef.current;
    if (!container) return;
    const distance = container.scrollHeight - container.scrollTop - container.clientHeight;
    setShowJump(distance > 80);
  };

  const scrollToBottom = () => {
    const container = messagesRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
    setShowJump(false);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const next: ChatAttachment[] = [];
    for (const file of files) {
      if (attachments.length + next.length >= maxAttachments) {
        onAttachmentError?.(`Maximum ${maxAttachments} attachments allowed.`);
        break;
      }
      if (maxAttachmentSize !== undefined && file.size > maxAttachmentSize) {
        onAttachmentError?.(
          `${file.name} exceeds max size (${formatBytes(maxAttachmentSize)}).`,
        );
        continue;
      }
      next.push({
        id: `${file.name}-${file.size}-${Date.now()}-${next.length}`,
        name: file.name,
        size: file.size,
        type: file.type,
        file,
      });
    }
    if (next.length > 0) {
      setAttachments((prev) => [...prev, ...next]);
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const canSubmitWhileLoading = queueMessages && loading;
  const hasPayload = Boolean(draft.trim()) || attachments.length > 0;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if ((!trimmed && attachments.length === 0) || disabled || readOnly || !onSend) return;
    if (loading && !queueMessages) return;

    if (canSubmitWhileLoading) {
      setQueued((prev) => [
        ...prev,
        { id: `q-${Date.now()}-${prev.length}`, text: trimmed, attachments },
      ]);
      setDraft("");
      setAttachments([]);
      return;
    }

    if (attachments.length > 0) {
      onSend(trimmed, attachments);
    } else {
      onSend(trimmed);
    }
    setDraft("");
    setAttachments([]);
  };

  const showHeader = Boolean(header || title || (showClearButton && onClear));
  let lastDateKey: string | undefined;

  return (
    <div
      className={`dx-chat ${compact ? "dx-chat--compact" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {showHeader ? (
        <div className="dx-chat__header">
          <div className="dx-chat__header-main">
            {title ? <div className="dx-chat__title">{title}</div> : null}
            {header}
          </div>
          {showClearButton && onClear ? (
            <Button
              type="button"
              variant="text"
              size="sm"
              disabled={disabled || messages.length === 0}
              onClick={onClear}
              aria-label={clearLabel}
            >
              <Icon name="delete_sweep" size={15} />
              {clearLabel}
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="dx-chat__body">
        <div
          ref={messagesRef}
          className="dx-chat__messages"
          style={{ maxHeight }}
          role="log"
          aria-live="polite"
          aria-busy={loading || undefined}
          tabIndex={0}
          aria-label="Chat messages"
          onScroll={handleScroll}
        >
          {messages.length === 0 ? (
            <div className="dx-chat__empty">{emptyLabel}</div>
          ) : (
            messages.map((msg) => {
              const kind = msg.kind ?? "message";
              const shouldRenderDate =
                showDateSeparator && Boolean(msg.date) && msg.date !== lastDateKey;
              if (msg.date) lastDateKey = msg.date;
              const dateLabel =
                msg.date && formatDateSeparator ? formatDateSeparator(msg.date) : msg.date;
              const footerNode = renderMessageFooter?.(msg);

              return (
                <div key={msg.id} className="dx-chat__entry">
                  {shouldRenderDate ? (
                    <div className="dx-chat__date-sep" role="separator">
                      <span>{dateLabel}</span>
                    </div>
                  ) : null}

                  <div
                    className={`dx-chat__msg dx-chat__msg--${msg.role} ${
                      kind !== "message" ? `dx-chat__msg--${kind}` : ""
                    }`.trim()}
                  >
                    {showAvatars && msg.avatar ? (
                      <div className="dx-chat__avatar">{msg.avatar}</div>
                    ) : null}
                    <div className="dx-chat__bubble">
                      {msg.author || msg.timestamp ? (
                        <div className="dx-chat__meta">
                          {msg.author ? (
                            <span className="dx-chat__author">{msg.author}</span>
                          ) : null}
                          {msg.timestamp ? (
                            <span className="dx-chat__time">{msg.timestamp}</span>
                          ) : null}
                        </div>
                      ) : null}

                      {msg.reasoning ? (
                        <details className="dx-chat__reasoning">
                          <summary className="dx-chat__reasoning-summary">
                            <Icon name="psychology" size={14} />
                            <span>{msg.reasoningLabel ?? "Reasoning"}</span>
                          </summary>
                          <div className="dx-chat__reasoning-body">{msg.reasoning}</div>
                        </details>
                      ) : null}

                      <div className="dx-chat__content">{msg.content}</div>

                      {msg.attachments && msg.attachments.length > 0 ? (
                        <div className="dx-chat__msg-attachments">
                          {msg.attachments.map((att) => (
                            <span key={att.id} className="dx-chat__attachment-chip">
                              <Icon name="attach_file" size={13} />
                              <span className="dx-chat__attachment-name">{att.name}</span>
                              {att.size !== undefined ? (
                                <span className="dx-chat__attachment-size">
                                  {formatBytes(att.size)}
                                </span>
                              ) : null}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {msg.toolCalls && msg.toolCalls.length > 0 ? (
                        <div className="dx-chat__tools">
                          {msg.toolCalls.map((tc) =>
                            renderToolCall ? (
                              <div key={tc.id} className="dx-chat__tool-custom">
                                {renderToolCall(tc, msg)}
                              </div>
                            ) : (
                              <div
                                key={tc.id}
                                className={`dx-chat__tool dx-chat__tool--${tc.status ?? "success"}`}
                              >
                                <div className="dx-chat__tool-head">
                                  <Icon name="build" size={13} />
                                  <code className="dx-chat__tool-name">{tc.name}</code>
                                  {tc.status ? (
                                    <span className="dx-chat__tool-status">{tc.status}</span>
                                  ) : null}
                                </div>
                                {tc.args !== undefined ? (
                                  <code className="dx-chat__tool-args">
                                    {formatToolArgs(tc.args)}
                                  </code>
                                ) : null}
                                {tc.result !== undefined ? (
                                  <div className="dx-chat__tool-result">{tc.result}</div>
                                ) : null}
                              </div>
                            ),
                          )}
                        </div>
                      ) : null}

                      {msg.approval ? (
                        <div className="dx-chat__approval">
                          {msg.approval.label ? (
                            <div className="dx-chat__approval-label">{msg.approval.label}</div>
                          ) : null}
                          {!msg.approval.status || msg.approval.status === "pending" ? (
                            <div className="dx-chat__approval-actions">
                              <Button
                                type="button"
                                size="sm"
                                variant="filled"
                                severity="primary"
                                disabled={disabled}
                                onClick={msg.approval.onApprove}
                              >
                                {msg.approval.approveLabel ?? "Approve"}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outlined"
                                severity="danger"
                                disabled={disabled}
                                onClick={msg.approval.onReject}
                              >
                                {msg.approval.rejectLabel ?? "Reject"}
                              </Button>
                            </div>
                          ) : (
                            <span
                              className={`dx-chat__approval-status dx-chat__approval-status--${msg.approval.status}`}
                            >
                              {msg.approval.status === "approved" ? "Approved" : "Rejected"}
                            </span>
                          )}
                        </div>
                      ) : null}

                      {msg.citations && msg.citations.length > 0 ? (
                        <ol className="dx-chat__citations" aria-label="Sources">
                          {msg.citations.map((c, idx) => (
                            <li key={c.id ?? `${c.title}-${idx}`} className="dx-chat__citation">
                              {c.url ? (
                                <a href={c.url} target="_blank" rel="noopener noreferrer">
                                  {c.title}
                                </a>
                              ) : (
                                <span>{c.title}</span>
                              )}
                              {c.snippet ? (
                                <span className="dx-chat__citation-snippet"> — {c.snippet}</span>
                              ) : null}
                            </li>
                          ))}
                        </ol>
                      ) : null}

                      {footerNode ? (
                        <div className="dx-chat__msg-footer">{footerNode}</div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          {loading ? (
            <div className="dx-chat__msg dx-chat__msg--assistant">
              <div className="dx-chat__bubble dx-chat__typing" role="status" aria-label="Typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        {showScrollToBottom && showJump ? (
          <button
            type="button"
            className="dx-chat__jump"
            aria-label="Scroll to bottom"
            onClick={scrollToBottom}
          >
            <Icon name="arrow_downward" size={16} />
          </button>
        ) : null}
      </div>

      {usage ? <div className="dx-chat__usage">{usage}</div> : null}

      {onSend && !readOnly ? (
        <div className="dx-chat__composer-wrap">
          {inputHeader ? <div className="dx-chat__input-header">{inputHeader}</div> : null}

          {queued.length > 0 ? (
            <div className="dx-chat__queue" aria-label="Queued messages">
              <span className="dx-chat__queue-label">Queued ({queued.length}):</span>
              {queued.map((q) => (
                <span key={q.id} className="dx-chat__attachment-chip">
                  <span className="dx-chat__attachment-name">{q.text || "(attachment)"}</span>
                  <button
                    type="button"
                    className="dx-chat__chip-remove"
                    aria-label={`Remove queued message: ${q.text || "(attachment)"}`}
                    onClick={() => setQueued((prev) => prev.filter((item) => item.id !== q.id))}
                  >
                    <Icon name="close" size={12} />
                  </button>
                </span>
              ))}
            </div>
          ) : null}

          {attachments.length > 0 ? (
            <div className="dx-chat__composer-attachments">
              {attachments.map((att) => (
                <span key={att.id} className="dx-chat__attachment-chip">
                  <Icon name="attach_file" size={13} />
                  <span className="dx-chat__attachment-name">{att.name}</span>
                  {att.size !== undefined ? (
                    <span className="dx-chat__attachment-size">{formatBytes(att.size)}</span>
                  ) : null}
                  <button
                    type="button"
                    className="dx-chat__chip-remove"
                    aria-label={`Remove ${att.name}`}
                    onClick={() => removeAttachment(att.id)}
                  >
                    <Icon name="close" size={12} />
                  </button>
                </span>
              ))}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="dx-chat__composer">
            {allowAttachments ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={accept}
                  multiple={maxAttachments > 1}
                  hidden
                  onChange={handleFileChange}
                />
                <Button
                  type="button"
                  variant="text"
                  size="sm"
                  disabled={disabled || (loading && !queueMessages)}
                  aria-label="Attach file"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Icon name="attach_file" size={16} />
                </Button>
              </>
            ) : null}

            <input
              type="text"
              value={draft}
              disabled={disabled || (loading && !queueMessages)}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={canSubmitWhileLoading ? "Queue a follow-up…" : placeholder}
              aria-label={placeholder}
              className="dx-input dx-chat__input"
            />

            {allowVoice ? (
              <SpeechToTextButton
                lang={voiceLang}
                disabled={disabled || (loading && !queueMessages)}
                onFinalTranscript={(chunk) =>
                  setDraft((prev) => (prev ? `${prev} ${chunk.trim()}` : chunk.trim()))
                }
              />
            ) : null}

            {loading && onStop ? (
              <Button
                type="button"
                variant="filled"
                severity="danger"
                size="sm"
                onClick={onStop}
              >
                <Icon name="stop" size={14} />
                {stopLabel}
              </Button>
            ) : null}

            {!loading || queueMessages ? (
              <Button
                type="submit"
                variant="filled"
                severity="primary"
                size="sm"
                disabled={disabled || !hasPayload}
              >
                {canSubmitWhileLoading ? "Queue" : sendLabel}
              </Button>
            ) : null}
          </form>

          {inputFooter ? <div className="dx-chat__input-footer">{inputFooter}</div> : null}
        </div>
      ) : null}
    </div>
  );
}
