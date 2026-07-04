"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Reflection } from "@/lib/habits/types";
import { todayISO } from "@/lib/habits/date";

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export function useReflection(date: string = todayISO()) {
  return useQuery<Reflection | null>({
    queryKey: ["reflection", date],
    queryFn: () =>
      fetchJSON<Reflection | null>(`/api/reflection?date=${date}`),
  });
}

interface SaveReflectionInput {
  date: string;
  wins?: string;
  improve?: string;
  learnings?: string;
}

export function useSaveReflection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveReflectionInput) =>
      fetchJSON<Reflection>("/api/reflection", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (r) =>
      qc.invalidateQueries({ queryKey: ["reflection", r.date] }),
  });
}
