import { Check, Circle, Loader2, X } from "lucide-react";
import type { CheckResult } from "../../services/setupCheck";

export function CheckRow({ c }: { c: CheckResult }) {
  const icon = {
    ok: <Check size={15} className="text-live" />,
    fail: <X size={15} className="text-red-400" />,
    running: <Loader2 size={15} className="animate-spin text-mute" />,
    idle: <Circle size={13} className="text-line" />,
  }[c.state];
  return (
    <div className="flex items-start gap-2.5 py-1.5">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <div className={`text-[13px] ${c.state === "fail" ? "text-red-300" : c.state === "ok" ? "text-ink" : "text-mute"}`}>{c.label}</div>
        {c.detail && <div className="text-[11.5px] text-mute">{c.detail}</div>}
      </div>
    </div>
  );
}
