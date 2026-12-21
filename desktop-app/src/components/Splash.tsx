import { motion } from "framer-motion";
import { Logo } from "./Logo";

/** Pantalla de carga: logo translúcido flotando, que se construye al abrir la app. */
export function Splash() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-bg"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <motion.div
        aria-hidden
        className="absolute h-[420px] w-[420px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(157,78,221,.22), rgba(255,123,84,.10) 45%, transparent 70%)", filter: "blur(30px)" }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: [0.9, 1.08, 0.9] }}
        transition={{ opacity: { duration: 1 }, scale: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
      />
      <div className="relative flex flex-col items-center gap-7">
        <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}>
          <Logo size={170} animated />
        </motion.div>
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 0.7 }}
        >
          <div className="text-[18px] font-semibold tracking-tight">AI Sync Workspace</div>
          <div className="mt-1 text-[12px] text-mute">Tus chats con IA, en equipo y en tiempo real</div>
        </motion.div>
        <div className="h-[3px] w-40 overflow-hidden rounded-full bg-line">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg,#ff7b54,#9d4edd,#4e8cff)" }}
            initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.3, ease: "easeInOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
