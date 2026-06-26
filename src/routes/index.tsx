import { createFileRoute } from "@tanstack/react-router";
import { Assistant } from "@/components/Assistant";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "RAVA — Voice AI Assistant" },
      { name: "description", content: "A glassy voice-enabled AI assistant. Ask anything by voice or text." },
    ],
  }),
});

function Index() {
  return <Assistant />;
}
