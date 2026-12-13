"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteProject,
  duplicateProject,
  readProjects,
} from "./projects-store";
import type { StoredProject } from "./types";

/**
 * Read the browser's local project list after hydration and keep it in sync
 * with every mutation made through this hook. No server round-trip.
 */
export function useLocalProjects() {
  const [projects, setProjects] = useState<StoredProject[]>([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    setProjects(readProjects());
    setReady(true);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const remove = useCallback(
    (id: string) => {
      deleteProject(id);
      refresh();
    },
    [refresh],
  );

  const duplicate = useCallback(
    (id: string) => {
      const copy = duplicateProject(id);
      refresh();
      return copy;
    },
    [refresh],
  );

  return { projects, ready, refresh, remove, duplicate };
}

export type { StoredProject };
