import { createFileRoute } from "@tanstack/react-router";
import { PlaygroundApp } from "@/components/playground/playground";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <PlaygroundApp />;
}
