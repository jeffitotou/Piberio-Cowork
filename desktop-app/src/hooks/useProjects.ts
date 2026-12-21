import { useCallback, useEffect, useState } from "react";
import { createProject, deleteProject, fetchProjects } from "../services/api";
import { getClient } from "../services/supabase";
import type { Project } from "../types";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      setProjects(await fetchProjects());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    const ch = getClient()
      .channel("projects-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "projects" }, (p) => {
        const row = p.new as Project;
        setProjects((prev) => (prev.some((x) => x.id === row.id) ? prev : [...prev, row]));
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "projects" }, (p) => {
        const id = (p.old as { id?: string }).id;
        if (id) setProjects((prev) => prev.filter((x) => x.id !== id));
      })
      .subscribe();
    return () => { void getClient().removeChannel(ch); };
  }, [reload]);

  const create = useCallback(async (name: string) => {
    const p = await createProject(name);
    setProjects((prev) => (prev.some((x) => x.id === p.id) ? prev : [...prev, p]));
    return p;
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteProject(id);
    setProjects((prev) => prev.filter((x) => x.id !== id));
  }, []);

  return { projects, loading, error, reload, create, remove };
}
