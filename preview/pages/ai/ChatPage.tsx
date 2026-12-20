import { useState } from "react";
import { Breadcrumb, Chat, Stack, Text, type ChatMessage } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "system",
    content: "Connected to Devstroop Ops Assistant",
  },
  {
    id: "m2",
    role: "user",
    author: "You",
    timestamp: "10:12",
    content: "Check certificate expiry across ap-south-1.",
  },
  {
    id: "m3",
    role: "assistant",
    author: "Assistant",
    timestamp: "10:12",
    content: "All 3 edge nodes in ap-south-1 have valid ACME certificates expiring in 41 days.",
  },
];

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);

  const handleSend = (text: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      author: "You",
      timestamp: "Now",
      content: text,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      author: "Assistant",
      timestamp: "Now",
      content: `Received: "${text}"`,
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
  };

  return (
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

      <DemoSection title="Conversational Message Thread" bare>
        <Chat messages={messages} onSend={handleSend} maxHeight={360} />
      </DemoSection>
    </Stack>
  );
}
