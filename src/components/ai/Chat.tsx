import { useEffect, useRef, useState, type FormEvent, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "../forms/Button.js";

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  author?: string;
  content: ReactNode;
  timestamp?: string;
  avatar?: ReactNode;
}

export interface ChatProps extends HTMLAttributes<HTMLDivElement> {
  messages: ChatMessage[];
  onSend?: (text: string) => void;
  placeholder?: string;
  sendLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  emptyLabel?: string;
  maxHeight?: number | string;
}

export function Chat({
  messages,
  onSend,
  placeholder = "Type a message…",
  sendLabel = "Send",
  loading = false,
  disabled = false,
  emptyLabel = "Start a conversation",
  maxHeight = 420,
  className = "",
  style,
  ...rest
}: ChatProps) {
  const [draft, setDraft] = useState("");
  const messagesRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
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
    }
  }, [messages, loading]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || disabled || loading || !onSend) return;
    onSend(trimmed);
    setDraft("");
  };

  return (
    <div className={`ui-chat ${className}`.trim()} style={style} {...rest}>
      <div
        ref={messagesRef}
        className="ui-chat__messages"
        style={{ maxHeight }}
        role="log"
        aria-live="polite"
        aria-busy={loading || undefined}
        tabIndex={0}
        aria-label="Chat messages"
      >
        {messages.length === 0 ? (
          <div className="ui-chat__empty">{emptyLabel}</div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`ui-chat__msg ui-chat__msg--${msg.role}`}>
              {msg.avatar ? <div className="ui-chat__avatar">{msg.avatar}</div> : null}
              <div className="ui-chat__bubble">
                {msg.author || msg.timestamp ? (
                  <div className="ui-chat__meta">
                    {msg.author ? <span className="ui-chat__author">{msg.author}</span> : null}
                    {msg.timestamp ? <span className="ui-chat__time">{msg.timestamp}</span> : null}
                  </div>
                ) : null}
                <div className="ui-chat__content">{msg.content}</div>
              </div>
            </div>
          ))
        )}
        {loading ? (
          <div className="ui-chat__msg ui-chat__msg--assistant">
            <div className="ui-chat__bubble ui-chat__typing" role="status" aria-label="Typing">
              <span />
              <span />
              <span />
            </div>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      {onSend ? (
        <form onSubmit={handleSubmit} className="ui-chat__composer">
          <input
            type="text"
            value={draft}
            disabled={disabled || loading}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="ui-input ui-chat__input"
          />
          <Button type="submit" variant="filled" severity="primary" size="sm" disabled={disabled || loading || !draft.trim()}>
            {sendLabel}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
