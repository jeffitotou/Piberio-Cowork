import { PlayCircle } from "lucide-react";
import type { ReactNode } from "react";
import { GUIDE_VIDEOS } from "../../config/guideVideos";

function embedUrl(u: string): string | null {
  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = u.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

/** Si hay video configurado para `id` lo reproduce; si no, muestra `fallback` (la animación) con una etiqueta. */
export function GuideVideo({ id, fallback }: { id: string; fallback: ReactNode }) {
  const url = (GUIDE_VIDEOS[id] ?? "").trim();
  if (!url) {
    return (
      <div className="relative">
        {fallback}
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white/80"><PlayCircle size={11} /> Video próximamente</span>
      </div>
    );
  }
  const emb = embedUrl(url);
  return (
    <div className="aspect-video overflow-hidden rounded-xl border border-line bg-black">
      {emb
        ? <iframe src={emb} title="Video guía" className="h-full w-full" allow="fullscreen; picture-in-picture" allowFullScreen />
        : <video src={url} controls className="h-full w-full" />}
    </div>
  );
}
