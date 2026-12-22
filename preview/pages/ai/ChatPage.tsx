import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Chat,
  DropDown,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type ChatAttachment,
  type ChatMessage,
  type ChatToolCall,
} from "../../../src";

const MODEL_OPTIONS = [
  { value: "gemini-2.5-pro", label: "gemini-2.5-pro" },
  { value: "gemini-2.5-flash", label: "gemini-2.5-flash" },
];
import { DemoSection } from "../../components/DemoSection";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "system",
    date: "Yesterday",
    content: "Connected to Devstroop Ops Assistant",
  },
  {
    id: "m2",
    role: "user",
    author: "You",
    date: "Yesterday",
    timestamp: "10:12",
    avatar: <Avatar initials="YO" size="sm" />,
    content: "Check certificate expiry across ap-south-1.",
  },
  {
    id: "m3",
    role: "assistant",
    author: "Assistant",
    date: "Today",
    timestamp: "09:04",
    avatar: <Avatar initials="AI" severity="primary" size="sm" />,
    content: "All 3 edge nodes in ap-south-1 have valid ACME certificates expiring in 41 days.",
  },
];

const AGENT_MESSAGES_INITIAL: ChatMessage[] = [
  {
    id: "ag-1",
    role: "user",
    author: "You",
    timestamp: "09:15",
    content: "Audit ap-south-1 latency and rotate any cert expiring within 7 days.",
  },
  {
    id: "ag-2",
    role: "assistant",
    author: "Ops Agent",
    timestamp: "09:15",
    reasoning:
      "1. Query edge latency metrics for ap-south-1.\n2. Inspect TLS leaf expiry across 3 edge nodes.\n3. Require operator approval before triggering cert rotation.",
    content: "Latency is healthy (p95 28 ms), but edge-02 has a certificate expiring in 4 days.",
    toolCalls: [
      {
        id: "tc-metrics",
        name: "query_edge_metrics",
        args: { region: "ap-south-1", window: "1h" },
        status: "success",
      },
      {
        id: "tc-certs",
        name: "inspect_tls_certs",
        args: { region: "ap-south-1" },
        status: "success",
        result: "edge-01: 41d · edge-02: 4d · edge-03: 41d",
      },
    ],
    citations: [
      {
        title: "ACME Renewal Runbook",
        url: "https://letsencrypt.org/docs/",
        snippet: "Automated HTTP-01 / DNS-01 renewal window",
      },
      {
        title: "ap-south-1 Edge Telemetry",
        snippet: "p50 14 ms · p95 28 ms · 0.02% 5xx",
      },
    ],
  },
];

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [loading, setLoading] = useState(false);
  const [showAvatars, setShowAvatars] = useState(true);
  const [readOnly, setReadOnly] = useState(false);
  const [compact, setCompact] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [model, setModel] = useState("gemini-2.5-pro");
  const [approvalStatus, setApprovalStatus] = useState<"pending" | "approved" | "rejected">("pending");
  const [attachmentNote, setAttachmentNote] = useState("");
  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    };
  }, []);

  const stopStreaming = () => {
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setLoading(false);
  };

  const simulateReply = (promptText: string, attachments?: ChatAttachment[]) => {
    stopStreaming();
    const replyId = `a-${Date.now() + 1}`;
    const fullReply = attachments?.length
      ? `Analyzed ${attachments.map((a) => a.name).join(", ")} for "${promptText || "attachment"}". No anomalies detected.`
      : `Simulated response from ${model} for: "${promptText}" — all edge nodes nominal.`;
    const words = fullReply.split(" ");
    let idx = 0;

    setLoading(true);
    setMessages((prev) => [
      ...prev,
      {
        id: replyId,
        role: "assistant",
        author: "Assistant",
        date: "Today",
        timestamp: "Now",
        avatar: <Avatar initials="AI" severity="primary" size="sm" />,
        content: "",
      },
    ]);

    streamTimerRef.current = setInterval(() => {
      idx += 2;
      const chunk = words.slice(0, idx).join(" ");
      setMessages((prev) =>
        prev.map((m) => (m.id === replyId ? { ...m, content: chunk } : m)),
      );
      if (idx >= words.length) {
        stopStreaming();
      }
    }, 90);
  };

  const handleSend = (text: string, attachments?: ChatAttachment[]) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      author: "You",
      date: "Today",
      timestamp: "Now",
      avatar: <Avatar initials="YO" size="sm" />,
      content: text || "(Sent attachments)",
      attachments,
    };
    setMessages((prev) => [...prev, userMsg]);
    simulateReply(text, attachments);
  };

  const agentMessages: ChatMessage[] = AGENT_MESSAGES_INITIAL.map((m) =>
    m.id === "ag-2"
      ? {
          ...m,
          approval: {
            label: "Rotate TLS certificate on edge-02 now?",
            status: approvalStatus,
            onApprove: () => setApprovalStatus("approved"),
            onReject: () => setApprovalStatus("rejected"),
          },
        }
      : m,
  );

  const renderGenerativeToolCall = (tc: ChatToolCall) => {
    if (tc.name === "query_edge_metrics") {
      return (
        <div className="dx-chat__tool">
          <div className="dx-chat__tool-head">
            <code className="dx-chat__tool-name">{tc.name}</code>
            <Badge severity="success" variant="flat">
              Generative UI
            </Badge>
          </div>
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Node</TableHeaderCell>
                <TableHeaderCell style={{ textAlign: "right" }}>p50</TableHeaderCell>
                <TableHeaderCell style={{ textAlign: "right" }}>p95</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>edge-01</TableCell>
                <TableCell style={{ textAlign: "right" }}>12 ms</TableCell>
                <TableCell style={{ textAlign: "right" }}>24 ms</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>edge-02</TableCell>
                <TableCell style={{ textAlign: "right" }}>16 ms</TableCell>
                <TableCell style={{ textAlign: "right" }}>31 ms</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      );
    }
    return (
      <div className="dx-chat__tool">
        <div className="dx-chat__tool-head">
          <code className="dx-chat__tool-name">{tc.name}</code>
          <span className="dx-chat__tool-status">{tc.status}</span>
        </div>
        {tc.result ? <div className="dx-chat__tool-result">{tc.result}</div> : null}
      </div>
    );
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "AI", icon: "auto_awesome" },
                { label: "Chat", icon: "forum" },
              ]}
            />
            <Text as="h1" variant="h2">
              Chat
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="interactive"
              title="Interactive Thread, Streaming, Queue, Voice & Attachments"
              description="Toggle chrome options, stream simulated replies with Stop/Queue, attach files, or dictate via voice."
              bare
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={16} align="center" wrap>
                  <Switch checked={showAvatars} onChange={setShowAvatars} label="Avatars" />
                  <Switch checked={compact} onChange={setCompact} label="Compact" />
                  <Switch checked={readOnly} onChange={setReadOnly} label="Read-only" />
                  <Switch checked={disabled} onChange={setDisabled} label="Disabled" />
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={() =>
                      setMessages((prev) => [
                        ...prev,
                        {
                          id: `err-${Date.now()}`,
                          role: "system",
                          kind: "error",
                          date: "Today",
                          content: "Simulated rate-limit error (HTTP 429). Retry in 5s.",
                        },
                      ])
                    }
                  >
                    Inject error
                  </Button>
                </Stack>

                <Chat
                  title="Ops Assistant"
                  header={
                    <DropDown
                      options={MODEL_OPTIONS}
                      value={model}
                      onChange={(next) => {
                        if (next) setModel(next);
                      }}
                      aria-label="Chat model"
                    />
                  }
                  showClearButton
                  onClear={() => {
                    stopStreaming();
                    setMessages([]);
                  }}
                  showAvatars={showAvatars}
                  showDateSeparator
                  readOnly={readOnly}
                  compact={compact}
                  disabled={disabled}
                  loading={loading}
                  queueMessages
                  allowAttachments
                  maxAttachmentSize={2 * 1024 * 1024}
                  onAttachmentError={setAttachmentNote}
                  allowVoice
                  messages={messages}
                  onSend={handleSend}
                  onStop={stopStreaming}
                  usage={<span>Model: {model} · {messages.length} messages</span>}
                  inputFooter={<span>Enter to send · Queue follow-ups while streaming</span>}
                  maxHeight={360}
                />
                {attachmentNote ? (
                  <Text variant="caption" muted>
                    {attachmentNote}
                  </Text>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="agentic"
              title="Tool Calls, Generative UI, Approvals, Reasoning & Citations"
              description="Rich assistant messages with collapsible reasoning, custom tool-call rendering, human-in-the-loop approval, and source citations."
              bare
            >
              <Stack gap={8}>
                <Chat
                  title="Incident Agent"
                  messages={agentMessages}
                  renderToolCall={renderGenerativeToolCall}
                  readOnly
                  maxHeight={420}
                  renderMessageFooter={(msg) =>
                    msg.role === "assistant" ? <span>Latency 1.2s · 412 tokens</span> : null
                  }
                />
                {approvalStatus !== "pending" ? (
                  <Stack orientation="horizontal" gap={8} align="center">
                    <Text variant="caption" muted>
                      Approval status: {approvalStatus}
                    </Text>
                    <Button size="sm" variant="text" onClick={() => setApprovalStatus("pending")}>
                      Reset approval
                    </Button>
                  </Stack>
                ) : null}
              </Stack>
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
            { id: "interactive", label: "Interactive & Streaming" },
            { id: "agentic", label: "Tools, Approvals & Citations" },
          ]}
        />
      </aside>
    </div>
  );
}
