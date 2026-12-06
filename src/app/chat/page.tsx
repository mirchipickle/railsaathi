import type { Metadata } from "next";
import { ChatInterface } from "@/components/ChatInterface";

export const metadata: Metadata = {
  title: "Chat — RailSaathi Web Prototype",
  description:
    "Bilingual English and Hindi conversational web prototype for Indian railway passengers with waitlisted and RAC tickets.",
};

export default function ChatPage() {
  return <ChatInterface />;
}
