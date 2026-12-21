import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { isConfigured } from "./services/config";
import { getMySlug } from "./services/identity";
import { touchPresence } from "./services/members";
import { useProjects } from "./hooks/useProjects";
import { useMessages } from "./hooks/useMessages";
import { useActivity } from "./hooks/useActivity";
import { setMuted, sounds } from "./utils/soundEffects";
import type { Message, Project } from "./types";
import { useSettings } from "./services/settings";
import { UpdateDialog } from "./components/UpdateDialog";
import { startAutoCheck, useUpdater } from "./services/updater";
import { getVersion } from "@tauri-apps/api/app";
import { SettingsDialog } from "./components/SettingsDialog";
import { AiHubDialog } from "./components/AiHubDialog";
import { DeleteGuideDialog } from "./components/DeleteGuideDialog";
import { NoDeletePermission } from "./services/api";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { LayoutControl } from "./components/LayoutControl";
import { Splash } from "./components/Splash";
import { Logo } from "./components/Logo";
import { Sidebar, type Presence } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { SplitView } from "./components/SplitView";
import { RightPanel } from "./components/RightPanel";
import { SetupWizard } from "./components/setup/SetupWizard";
import { ProfileGate } from "./components/ProfileGate";
import { ProfileDialog } from "./components/ProfileDialog";
import { useMembers } from "./hooks/useMembers";
import { useVisibleMembers } from "./hooks/useVisibleMembers";
import { MemberPicker } from "./components/MemberPicker";
import type { Member } from "./types";

const ONLINE_WINDOW = 10 * 60_000;
const SEEN_WINDOW = 2 * 60_000;
const HEARTBEAT = 60_000;

function Workspace({ me, members }: { me: Member; members: Member[] }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const [guideFor, setGuideFor] = useState<Project | null>(null);
  const [aisOpen, setAisOpen] = useState(false);
  const { projects, create, remove, error: projError } = useProjects();
  const { muted } = useSettings();
  const upd = useUpdater();
  const [appVersion, setAppVersion] = useState("");
  useEffect(() => { getVersion().then(setAppVersion).catch(() => {}); return startAutoCheck(); }, []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  useEffect(() => {
    if (!activeId && projects.length) {
      setActiveId(projects.find((p) => p.name === "#general")?.id ?? projects[0].id);
    }
  }, [projects, activeId]);

  const onIncoming = useCallback((m: Message) => {
    if (m.author === me.slug && m.role === "user") sounds.own();
    else sounds.forSource(m.ai_source);
  }, [me.slug]);

  // Latido de presencia: marca "visto" cada minuto
  useEffect(() => {
    void touchPresence(me.slug);
    const t = setInterval(() => void touchPresence(me.slug), HEARTBEAT);
    return () => clearInterval(t);
  }, [me.slug]);

  const { messages, unread, status, lastSeen, error: msgError, togglePin } = useMessages(activeId, onIncoming);
  const { entries } = useActivity(projects);

  // Sonido de error al desconectarse
  const prevStatus = useRef(status);
  useEffect(() => {
    if (prevStatus.current === "online" && status === "offline") sounds.error();
    if (prevStatus.current === "offline" && status === "online") sounds.online();
    prevStatus.current = status;
  }, [status]);

  const pin = useCallback(async (m: Message) => {
    try {
      await togglePin(m);
      if (!m.is_pinned) sounds.pin(); else sounds.unpin();
    } catch { sounds.error(); }
  }, [togglePin]);

  const activeProject = projects.find((p) => p.id === activeId) ?? null;
  const pinned = useMemo(() => messages.filter((m) => m.is_pinned), [messages]);

  const working = useMemo(() => {
    const w: Record<string, boolean> = {};
    for (const e of entries) if (e.working && e.project_id === activeId) w[e.author] = true;
    return w;
  }, [entries, activeId]);

  const presence = useMemo(() => {
    const out: Record<string, Presence> = {};
    for (const m of members) {
      const anyWorking = entries.some((e) => e.working && e.author === m.slug);
      const seen = m.last_seen_at ? new Date(m.last_seen_at).getTime() : 0;
      const lastAct = Math.max(lastSeen[m.slug] ?? 0, ...entries.filter((e) => e.author === m.slug).map((e) => new Date(e.at).getTime()), 0);
      const now = Date.now();
      out[m.slug] = anyWorking ? "working" : now - lastAct < ONLINE_WINDOW || now - seen < SEEN_WINDOW ? "online" : "idle";
    }
    return out;
  }, [entries, lastSeen, members]);
  const vis = useVisibleMembers(me, members);

  const toggleMute = () => setMuted(!muted);
  const confirmDelete = async () => {
    if (!toDelete) return;
    try { await remove(toDelete.id); }
    catch (e) {
      if (e instanceof NoDeletePermission) { setGuideFor(toDelete); setToDelete(null); return; }
      throw e;
    }
    if (toDelete.id === activeId) setActiveId(null);
    sounds.unpin();
  };
  const retryDelete = async () => {
    if (!guideFor) return;
    await remove(guideFor.id);
    if (guideFor.id === activeId) setActiveId(null);
    sounds.unpin();
  };
  const createProject = async (name: string) => { const p = await create(name); setActiveId(p.id); };
  const err = projError || msgError;

  return (
    <div className="flex h-full">
      <Sidebar projects={projects} activeId={activeId} unread={unread} status={status} members={members} mySlug={me.slug} presence={presence} onEditProfile={() => setProfileOpen(true)} onSelect={setActiveId} onCreate={createProject} onDelete={setToDelete} />
      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar title={activeProject?.name ?? "..."} muted={muted} panelOpen={panelOpen} onToggleMute={toggleMute} onTogglePanel={() => setPanelOpen((o) => !o)} onOpenSettings={() => setSettingsOpen(true)} onOpenAis={() => setAisOpen(true)}
          layout={<LayoutControl visible={vis.visible} />}
          picker={<MemberPicker members={members} mySlug={me.slug} visible={vis.visible.map((m) => m.slug)} pinned={vis.pinned} onToggle={vis.toggle} onTogglePin={vis.togglePin} onShowAll={vis.showAll} />} />
        {err && <div className="border-b border-red-500/30 bg-red-500/10 px-4 py-1.5 text-[12px] text-red-300">Error: {err}</div>}
        <div className="flex min-h-0 flex-1">
          <SplitView messages={messages} projectId={activeId} me={me} visible={vis.visible} working={working} onTogglePin={pin} />
          <RightPanel open={panelOpen} projects={projects} members={members} activeId={activeId} activity={entries} pinned={pinned} onUnpin={pin} />
        </div>
      </main>
      <AnimatePresence>
        {upd.dialogOpen && <UpdateDialog key="update" current={appVersion} />}
        {settingsOpen && <SettingsDialog key="settings" me={me} onEditProfile={() => setProfileOpen(true)} onClose={() => setSettingsOpen(false)} />}
        {aisOpen && <AiHubDialog key="ais" onClose={() => setAisOpen(false)} />}
        {guideFor && <DeleteGuideDialog key="delguide" projectName={guideFor.name} onRetry={retryDelete} onClose={() => setGuideFor(null)} />}
        {toDelete && (
          <ConfirmDialog
            key="confirm"
            title={`¿Borrar ${toDelete.name}?`}
            body="Se borrará el proyecto y todos sus mensajes y fijados, para todo el equipo. No se puede deshacer."
            confirmLabel="Borrar proyecto"
            onConfirm={confirmDelete}
            onClose={() => setToDelete(null)}
          />
        )}
      </AnimatePresence>
      {profileOpen && <ProfileDialog members={members} mySlug={me.slug} onClose={() => setProfileOpen(false)} />}
    </div>
  );
}

function Gate() {
  const { members, loaded } = useMembers();
  const [slug, setSlug] = useState(getMySlug());
  if (!loaded) return (
    <div className="grid h-full place-items-center">
      <div className="flex flex-col items-center gap-4 text-[13px] text-mute">
        <div className="floaty"><Logo size={56} /></div>
        Conectando…
      </div>
    </div>
  );
  const me = members.find((m) => m.slug === slug);
  if (!me) return <ProfileGate members={members} onDone={setSlug} />;
  return <Workspace me={me} members={members} />;
}

export default function App() {
  const [configured, setConfigured] = useState(isConfigured());
  const { reduceMotion } = useSettings();
  const [splash, setSplash] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), reduceMotion ? 700 : 3000);
    return () => clearTimeout(t);
  }, [reduceMotion]);
  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      {configured ? <Gate /> : <SetupWizard onDone={() => setConfigured(true)} />}
      <AnimatePresence>{splash && <Splash key="splash" />}</AnimatePresence>
    </MotionConfig>
  );
}
