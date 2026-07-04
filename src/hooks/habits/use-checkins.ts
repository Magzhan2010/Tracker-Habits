"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CheckIn } from "@/lib/habits/types";
import { lastNDays } from "@/lib/habits/date";

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

// Загружаем последние 366 дней отметок — этого хватит и для недельной полосы,
// и для годового heatmap.
export function useCheckIns() {
  const days = lastNDays(366);
  return useQuery<CheckIn[]>({
    queryKey: ["checkins", days[0], days[days.length - 1]],
    queryFn: () =>
      fetchJSON<CheckIn[]>(
        `/api/checkins?from=${days[0]}&to=${days[days.length - 1]}`
      ),
  });
}

interface UpsertCheckInInput {
  habitId: string;
  date: string;
  value?: number;
  completed?: boolean;
  note?: string;
}

export function useUpsertCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpsertCheckInInput) =>
      fetchJSON<CheckIn>("/api/checkins", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checkins"] }),
  });
}

export function useDeleteCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, date }: { habitId: string; date: string }) =>
      fetchJSON<{ ok: boolean }>(
        `/api/checkins/${date}?habitId=${habitId}`,
        { method: "DELETE" }
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["checkins"] }),
  });
}
