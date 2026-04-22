"use client";

import { SessionGate } from "@/components/session/session-gate";
import { AppMain } from "@/components/shell/app-main";

export default function HomePage() {
  return (
    <SessionGate>
      <AppMain />
    </SessionGate>
  );
}
