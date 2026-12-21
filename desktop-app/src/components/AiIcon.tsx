import { useId } from "react";
import { Bot } from "lucide-react";
import { aiColor } from "../utils/aiSources";

/** Iconos propios y sencillos de cada IA (no son los logos oficiales). */
export function AiIcon({ src, size = 16 }: { src: string; size?: number }) {
  const gid = useId().replace(/:/g, "");
  const common = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true } as const;

  if (src === "claude") {
    return (
      <svg {...common} fill="#ff7b54">
        {[0, 45, 90, 135].map((a) => (
          <rect key={a} x="10.6" y="2" width="2.8" height="20" rx="1.4" transform={`rotate(${a} 12 12)`} />
        ))}
        <circle cx="12" cy="12" r="2.6" fill="#ffb26b" />
      </svg>
    );
  }
  if (src === "gemini") {
    return (
      <svg {...common}>
        <defs>
          <linearGradient id={gid} x1="3" y1="3" x2="21" y2="21">
            <stop offset="0" stopColor="#4e8cff" />
            <stop offset="1" stopColor="#9d4edd" />
          </linearGradient>
        </defs>
        <path fill={`url(#${gid})`} d="M12 1.5C12.9 7.6 16.4 11.1 22.5 12 16.4 12.9 12.9 16.4 12 22.5 11.1 16.4 7.6 12.9 1.5 12 7.6 11.1 11.1 7.6 12 1.5Z" />
      </svg>
    );
  }
  if (src === "chatgpt") {
    return (
      <svg {...common} fill="none" stroke="#10a37f" strokeWidth="1.9" strokeLinejoin="round">
        {[0, 60, 120].map((a) => (
          <rect key={a} x="6" y="3" width="12" height="18" rx="6" transform={`rotate(${a} 12 12)`} />
        ))}
      </svg>
    );
  }
  if (src === "deepseek") {
    return (
      <svg {...common}>
        <path fill="#4d6bfe" d="M2.5 13.2C2.5 8.6 6.6 6 11.4 6c4.2 0 7.6 2 8.7 5.2l2-2.7c.3 2.2-.3 4-1.7 5.2-1.6 3-4.9 4.8-8.9 4.8-4.4 0-7-2.2-7-5.3Z" />
        <circle cx="7.6" cy="11.6" r="1.25" fill="#fff" />
        <path d="M11.5 15.3c1.4.8 3 .8 4.4 0" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity=".8" />
      </svg>
    );
  }
  return <Bot size={size} color={aiColor(src)} strokeWidth={2} />;
}
