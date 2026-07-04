"use client";

import { Card } from "@/components/ui/card";
import { UserRound } from "lucide-react";
import type { Habit } from "@/lib/habits/types";
import { getColor } from "@/lib/habits/types";
import { cn } from "@/lib/utils";

interface IdentityBannerProps {
  habits: Habit[];
}

// Сборная "лента идентичностей" — все identity-утверждения пользователя в одном блоке.
// По Джеймсу Клиру именно идентичность важнее цели: «я — читатель», а не «я прочитаю 20 стр.».
export function IdentityBanner({ habits }: IdentityBannerProps) {
  const identities = habits
    .filter((h) => h.identity && h.identity.trim())
    .map((h) => ({ id: h.id, identity: h.identity!.trim(), color: h.color }));

  if (identities.length === 0) return null;

  return (
    <Card className="border-border/50 bg-gradient-to-br from-emerald-500/5 via-transparent to-amber-500/5">
      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <UserRound className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-medium text-muted-foreground">
            Моя идентичность
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {identities.map((it) => {
            const scheme = getColor(it.color);
            return (
              <span
                key={it.id}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm",
                  scheme.bg,
                  scheme.border,
                  scheme.text
                )}
              >
                Я — {it.identity}
              </span>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
