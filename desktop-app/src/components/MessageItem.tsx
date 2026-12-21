import { memo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Code2, Copy, Pin, PinOff, User } from "lucide-react";
import type { Message } from "../types";
import { formatTime, copyText } from "../utils/clipboard";
import { aiColor, aiGradient, aiLabel } from "../utils/aiSources";
import { AiIcon } from "./AiIcon";
import { MarkdownView } from "./MarkdownView";

interface Props {
  message: Message;
  animate: boolean;
  /** Color del colaborador dueño de la columna (para el avatar de "Tú"). */
  memberColor?: string;
  onTogglePin: (m: Message) => void;
}

const AI_COLOR: Record<string, string> = { claude: "255,123,84", gemini: "78,140,255", chatgpt: "16,163,127", deepseek: "77,107,254" };

function MessageItemBase({ message: m, animate, memberColor = "#4e8cff", onTogglePin }: Props) {
  const [copied, setCopied] = useState(false);
  const isUser = m.role === "user";
  const hasCode = /```/.test(m.content);
  const glow = `rgba(${AI_COLOR[m.ai_source] ?? "124,140,255"},.55)`;
  const copy = async () => {
    if (await copyText(m.content)) { setCopied(true); setTimeout(() => setCopied(false), 1500); }
  };

  const bubble = isUser
    ? "ml-auto rounded-2xl rounded-br-md border"
    : "mr-auto rounded-2xl rounded-bl-md border border-line bg-panel";
  const width = hasCode ? "w-full max-w-full" : isUser ? "max-w-[85%]" : "max-w-[94%]";

  return (
    <motion.div
      initial={animate ? { opacity: 0, x: isUser ? 18 : -18, scale: 0.98 } : false}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      whileHover={{ y: -1 }}
      className={`group relative mb-4 px-4 py-3 ${bubble} ${width} ${m.is_pinned ? "pinned" : ""}`}
      style={{
        ["--glow" as string]: glow,
        background: isUser ? "linear-gradient(135deg,var(--user-from),var(--user-to))" : undefined,
        borderColor: isUser ? "var(--user-line)" : m.is_pinned ? glow : undefined,
        color: isUser ? "var(--user-ink)" : undefined,
      }}
    >
      {/* Franja de color: IA (gradiente de su marca) o tú (color del colaborador) */}
      <span
        className={`absolute top-3 h-[calc(100%-1.5rem)] w-[3px] rounded ${isUser ? "right-0 rounded-l" : "left-0 rounded-r"}`}
        style={{ background: isUser ? memberColor : aiGradient(m.ai_source) }}
      />
      <div className="mb-2 flex items-center gap-2 text-[11px] text-mute">
        <motion.span
          whileHover={{ scale: 1.18, rotate: isUser ? 0 : 12 }}
          transition={{ type: "spring", stiffness: 400, damping: 14 }}
          className="grid h-5 w-5 place-items-center rounded-full text-[#121214]"
          style={isUser ? { background: memberColor } : { background: `${aiColor(m.ai_source)}26`, border: `1px solid ${aiColor(m.ai_source)}55` }}
        >
          {isUser ? <User size={11} strokeWidth={2.6} /> : <AiIcon src={m.ai_source} size={13} />}
        </motion.span>
        <span className="font-semibold" style={{ color: isUser ? "inherit" : undefined }}>
          {isUser ? "Tú" : aiLabel(m.ai_source)}
        </span>
        {isUser && <span className="opacity-70">→ {aiLabel(m.ai_source)}</span>}
        {hasCode && (
          <span className="flex items-center gap-1 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px]">
            <Code2 size={10} /> código
          </span>
        )}
        <span className="opacity-70">· {formatTime(m.created_at)}</span>
        <div className="ml-auto flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button onClick={copy} title="Copiar mensaje" className="hv rounded-md p-1 hover:text-ink">
            {copied ? <Check size={13} className="text-live" /> : <Copy size={13} />}
          </button>
        </div>
        <button
          onClick={() => onTogglePin(m)}
          title={m.is_pinned ? "Desfijar del contexto" : "Fijar en contexto"}
          className={`hv rounded-md p-1 ${m.is_pinned ? "text-claude2" : "opacity-0 group-hover:opacity-100 hover:text-ink"}`}
        >
          {m.is_pinned ? <PinOff size={13} /> : <Pin size={13} />}
        </button>
      </div>
      <div className="msg-body">
        <MarkdownView text={m.content} />
      </div>
    </motion.div>
  );
}

export const MessageItem = memo(MessageItemBase);
