import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Chat, type ChatMessage } from "./Chat.js";
import { AiPrompt } from "./AiPrompt.js";
import { SpeechToTextButton } from "./SpeechToTextButton.js";

describe("Chat", () => {
  it("renders header, clear button, date separators, reasoning, citations, tool calls, and approval actions", () => {
    const onClear = vi.fn();
    const onApprove = vi.fn();
    const onReject = vi.fn();

    const messages: ChatMessage[] = [
      {
        id: "m1",
        role: "user",
        author: "You",
        date: "2026-12-20",
        timestamp: "09:00",
        content: "Check cluster health",
      },
      {
        id: "m2",
        role: "assistant",
        author: "Ops AI",
        date: "2026-12-21",
        timestamp: "09:01",
        reasoning: "Querying regional telemetry first.",
        content: "1 node needs a certificate rotation.",
        toolCalls: [
          {
            id: "tc1",
            name: "check_certs",
            args: { region: "ap-south-1" },
            status: "success",
            result: "edge-02 expires in 3 days",
          },
        ],
        approval: {
          label: "Rotate TLS cert on edge-02?",
          status: "pending",
          onApprove,
          onReject,
        },
        citations: [{ title: "ACME Runbook", url: "https://example.com/runbook" }],
      },
    ];

    render(
      <Chat
        title="Ops Assistant"
        showClearButton
        onClear={onClear}
        showDateSeparator
        messages={messages}
        usage={<span>420 tokens</span>}
      />,
    );

    expect(screen.getByText("Ops Assistant")).toBeInTheDocument();
    expect(screen.getByText("2026-12-20")).toBeInTheDocument();
    expect(screen.getByText("2026-12-21")).toBeInTheDocument();
    expect(screen.getByText("Reasoning")).toBeInTheDocument();
    expect(screen.getByText("check_certs")).toBeInTheDocument();
    expect(screen.getByText("ACME Runbook")).toBeInTheDocument();
    expect(screen.getByText("420 tokens")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(onReject).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("supports onStop during loading, hides composer in readOnly, and flushes queued messages", () => {
    const onSend = vi.fn();
    const onStop = vi.fn();

    const { rerender } = render(
      <Chat
        messages={[]}
        onSend={onSend}
        onStop={onStop}
        loading
        queueMessages
        compact
      />,
    );

    const input = screen.getByPlaceholderText("Queue a follow-up…");
    fireEvent.change(input, { target: { value: "Next question" } });
    fireEvent.click(screen.getByRole("button", { name: "Queue" }));

    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByText("Next question")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledTimes(1);

    rerender(
      <Chat
        messages={[]}
        onSend={onSend}
        onStop={onStop}
        loading={false}
        queueMessages
        compact
      />,
    );
    expect(onSend).toHaveBeenCalledWith("Next question");

    rerender(<Chat messages={[]} onSend={onSend} readOnly />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("AiPrompt", () => {
  it("supports context, autoSubmitSuggestions, output panel, copy, regenerate, and refinements", () => {
    const onSubmit = vi.fn();
    const onContextChange = vi.fn();
    const onRefine = vi.fn();
    const onCopy = vi.fn();
    const onRegenerate = vi.fn();

    render(
      <AiPrompt
        models={["gemini-2.5-pro", "gemini-2.5-flash"]}
        suggestions={["Summarize"]}
        autoSubmitSuggestions
        context="Original draft text"
        onContextChange={onContextChange}
        output="Concise summary output"
        refinements={[{ id: "shorter", label: "Shorter" }]}
        onSubmit={onSubmit}
        onRefine={onRefine}
        onCopy={onCopy}
        onRegenerate={onRegenerate}
      />,
    );

    fireEvent.change(screen.getByLabelText("Context"), {
      target: { value: "Updated draft text" },
    });
    expect(onContextChange).toHaveBeenCalledWith("Updated draft text");

    fireEvent.click(screen.getByRole("button", { name: "Summarize" }));
    expect(onSubmit).toHaveBeenCalledWith("Summarize", "gemini-2.5-pro");

    expect(screen.getByText("Concise summary output")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(onCopy).toHaveBeenCalledWith("Concise summary output");

    fireEvent.click(screen.getByRole("button", { name: "Regenerate" }));
    expect(onRegenerate).toHaveBeenCalledWith("gemini-2.5-pro");

    fireEvent.click(screen.getByRole("button", { name: "Shorter" }));
    expect(onRefine).toHaveBeenCalledWith(
      { id: "shorter", label: "Shorter" },
      "gemini-2.5-pro",
    );
  });
  it("preserves uncontrolled draft on override submit and hides Copy for ReactNode output", () => {
    const onSubmit = vi.fn();
    const onCopy = vi.fn();

    render(
      <AiPrompt
        suggestions={["Summarize"]}
        autoSubmitSuggestions
        output={<span>Rich node output</span>}
        onSubmit={onSubmit}
        onCopy={onCopy}
      />,
    );

    const textarea = screen.getByPlaceholderText("Ask anything…");
    fireEvent.change(textarea, { target: { value: "My draft in progress" } });
    fireEvent.click(screen.getByRole("button", { name: "Summarize" }));

    expect(onSubmit).toHaveBeenCalledWith("Summarize", undefined);
    expect(textarea).toHaveValue("My draft in progress");
    expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
  });
});

describe("Chat queue draining", () => {
  it("drains multiple queued messages even when onSend does not toggle loading and labels remove buttons", () => {
    const onSend = vi.fn();
    const { rerender } = render(
      <Chat messages={[]} onSend={onSend} loading queueMessages />,
    );

    const input = screen.getByPlaceholderText("Queue a follow-up…");
    fireEvent.change(input, { target: { value: "First queued" } });
    fireEvent.click(screen.getByRole("button", { name: "Queue" }));
    fireEvent.change(input, { target: { value: "Second queued" } });
    fireEvent.click(screen.getByRole("button", { name: "Queue" }));

    expect(
      screen.getByRole("button", { name: "Remove queued message: First queued" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remove queued message: Second queued" }),
    ).toBeInTheDocument();

    rerender(<Chat messages={[]} onSend={onSend} loading={false} queueMessages />);

    expect(onSend).toHaveBeenNthCalledWith(1, "First queued");
    expect(onSend).toHaveBeenNthCalledWith(2, "Second queued");
    expect(onSend).toHaveBeenCalledTimes(2);
  });
});

describe("SpeechToTextButton", () => {
  it("renders disabled gracefully when Web Speech API is unavailable", () => {
    render(<SpeechToTextButton />);
    const btn = screen.getByRole("button", { name: "Start voice input" });
    expect(btn).toBeDisabled();
  });
});
