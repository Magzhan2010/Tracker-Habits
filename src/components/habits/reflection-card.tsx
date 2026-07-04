"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Sparkles, Save } from "lucide-react";
import {
  useReflection,
  useSaveReflection,
} from "@/hooks/habits/use-reflection";
import { todayISO, formatLongDate } from "@/lib/habits/date";
import { toast } from "sonner";

type Draft = Partial<{ wins: string; improve: string; learnings: string }>;

const FIELDS = [
  {
    key: "wins" as const,
    label: "Что сегодня получилось?",
    placeholder: "Маленькие победы — например, не открыл соцсети до обеда.",
  },
  {
    key: "improve" as const,
    label: "Что можно улучшить?",
    placeholder: "Что помешало? Что попробовать завтра?",
  },
  {
    key: "learnings" as const,
    label: "Что я сегодня понял о себе?",
    placeholder: "Идея, инсайт, наблюдение — любое.",
  },
] as const;

export function ReflectionCard() {
  const today = todayISO();
  const { data: reflection, isLoading } = useReflection(today);
  const save = useSaveReflection();

  // Локальный «черновик»: только поля, которые юзер отредактировал руками.
  // Остальное берём с сервера — это позволяет не делать useEffect+setState,
  // который линтер считает антипаттерном.
  const [draft, setDraft] = useState<Draft>({});

  const values = {
    wins: draft.wins !== undefined ? draft.wins : reflection?.wins ?? "",
    improve:
      draft.improve !== undefined ? draft.improve : reflection?.improve ?? "",
    learnings:
      draft.learnings !== undefined
        ? draft.learnings
        : reflection?.learnings ?? "",
  };

  const serverValues = {
    wins: reflection?.wins ?? "",
    improve: reflection?.improve ?? "",
    learnings: reflection?.learnings ?? "",
  };
  const dirty =
    values.wins !== serverValues.wins ||
    values.improve !== serverValues.improve ||
    values.learnings !== serverValues.learnings;

  function handleSave() {
    save.mutate(
      { date: today, ...values },
      {
        onSuccess: () => {
          // После успешного сохранения сбрасываем черновик —
          // значения подтянутся уже с сервера.
          setDraft({});
          toast.success("Рефлексия сохранена");
        },
        onError: () => toast.error("Не удалось сохранить"),
      }
    );
  }

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-amber-500" />
          Рефлексия за день
        </CardTitle>
        <p className="text-xs text-muted-foreground">{formatLongDate(today)}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? null : (
          <>
            {FIELDS.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label htmlFor={f.key} className="text-xs">
                  {f.label}
                </Label>
                <Textarea
                  id={f.key}
                  value={values[f.key]}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, [f.key]: e.target.value }))
                  }
                  placeholder={f.placeholder}
                  rows={2}
                  className="resize-none text-sm"
                />
              </div>
            ))}
            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={save.isPending || !dirty}
                size="sm"
                className="gap-1.5"
              >
                <Save className="size-3.5" />
                {save.isPending ? "Сохраняю..." : "Сохранить"}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
