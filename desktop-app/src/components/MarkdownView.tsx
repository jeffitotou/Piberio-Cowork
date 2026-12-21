import { Children, isValidElement, memo, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";
import { copyText } from "../utils/clipboard";

// Saltos de línea simples = <br> (como en el chat original). Plugin propio para
// no añadir dependencias (equivale a remark-breaks).
type MdNode = { type: string; value?: string; children?: MdNode[] };
function breakLines(node: MdNode) {
  if (!node.children) return;
  const out: MdNode[] = [];
  for (const c of node.children) {
    if (c.type === "text" && c.value?.includes("\n")) {
      c.value.split("\n").forEach((part, i) => {
        if (i > 0) out.push({ type: "break" });
        if (part) out.push({ type: "text", value: part });
      });
    } else {
      if (c.type !== "code" && c.type !== "inlineCode") breakLines(c);
      out.push(c);
    }
  }
  node.children = out;
}
const remarkBreaks = () => (tree: MdNode) => breakLines(tree);

function nodeText(n: ReactNode): string {
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(nodeText).join("");
  if (isValidElement(n)) return nodeText((n.props as { children?: ReactNode }).children);
  return "";
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const [done, setDone] = useState(false);
  const child = Children.toArray(children)[0];
  let lang = "";
  let text = "";
  if (isValidElement(child)) {
    const p = child.props as { className?: string; children?: ReactNode };
    lang = /language-([\w-]+)/.exec(p.className || "")?.[1] ?? "";
    text = nodeText(p.children).replace(/\n$/, "");
  }
  const copy = async () => {
    if (await copyText(text)) { setDone(true); setTimeout(() => setDone(false), 1500); }
  };
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-line text-ink" style={{ background: "var(--code-bg)" }}>
      <div className="flex items-center justify-between border-b border-line bg-panel2 px-3 py-1.5 text-[11px] text-mute">
        <span className="flex items-center gap-1.5 font-mono uppercase tracking-wide"><span className="h-2 w-2 rounded-full bg-live" />{lang || "código"}</span>
        <button onClick={copy} className="hv flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:text-ink">
          {done ? <Check size={12} className="text-live" /> : <Copy size={12} />}
          {done ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto p-3.5" style={{ color: "var(--code-ink)" }}>{children}</pre>
    </div>
  );
}

function MarkdownViewBase({ text }: { text: string }) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

export const MarkdownView = memo(MarkdownViewBase);
