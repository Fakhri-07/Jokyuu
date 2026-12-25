import type { ReactNode } from "react";
import { Mascot } from "@/components/mascot";
import { MotionProvider } from "@/components/motion-provider";

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="surface flex flex-col items-center gap-4 p-8 text-center">
      <MotionProvider><Mascot expression="sleepy" size="sm" /></MotionProvider>
      <div>
        <h2 className="text-2xl">{title}</h2>
        <div className="mt-1.5 text-muted">{children}</div>
      </div>
    </div>
  );
}
