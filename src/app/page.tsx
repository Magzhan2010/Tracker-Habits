"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Leaf,
  Skull,
  Flame,
  Target,
  Sparkles,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Zap,
  Brain,
  Moon,
  Sun,
} from "lucide-react";
import { LandingAuthButton } from "@/components/habits/user-menu";
import { useTheme } from "next-themes";

export default function LandingPage() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Leaf className="size-5" />
            </div>
            <span className="font-semibold">Atomic Tracker</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              aria-label="Сменить тему"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              suppressHydrationWarning
            >
              {resolvedTheme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </Button>
            <LandingAuthButton />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-500 mb-6">
                <Sparkles className="size-3" />
                По методу Джеймса Клира · «Атомные привычки»
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
                Маленькие действия каждый день.{" "}
                <span className="text-emerald-500">Большая перемена</span> через год.
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl">
                Личный трекер привычек, который помогает формировать полезные действия
                (читать, заниматься, медитировать) и избавляться от вредных
                (соцсети, зависимости, прокрастинация). Без шума. Без рекламы.
                Только ты и твой прогресс.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Button size="lg" asChild className="gap-2 text-base">
                  <Link href="/register">
                    Начать бесплатно
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="text-base">
                  <Link href="/login">У меня уже есть аккаунт</Link>
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Бесплатно навсегда · Данные хранятся локально · Без email-рассылок
              </p>
            </motion.div>
          </div>
        </section>

        {/* Зачем создан трекер */}
        <section className="border-t border-border/40 bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Зачем я создал этот трекер
              </h2>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                Я учу Python и поднимаю английский с B1 до B2.Мне нужно учиться и быть в фокусе — но я ловил себя на том, что
                прокрастинировал: открывал соцсети, отвлекался на зависимости,
                терял концентрацию. Я перепробовал кучу приложений — все они
                были либо перегружены, либо просили подписку, либо не давали
                того, что нужно.
              </p>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                Поэтому я решил прочитать 
                "Атомные Привычки" построил свой трекер — по методу Джеймса Клира. Идея простая: <span className="text-foreground font-medium">
                ты не поднимаешься на уровень своих целей, ты падаешь до уровня
                своих систем</span>. Этот трекер — твоя система.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="border-emerald-500/20 bg-emerald-500/5">
                <CardContent className="pt-6">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500 mb-4">
                    <Leaf className="size-5" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Формируй полезное</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Читать 20 страниц в день. 2 часа Python. Английский.
                    Зарядка. Медитация. Задай количественную цель — трекер
                    покажет прогресс и не даст забыть.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-rose-500/20 bg-rose-500/5">
                <CardContent className="pt-6">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500 mb-4">
                    <Skull className="size-5" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Избавляйся от вредного</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Соцсети до обеда. Фильмы или игры до утра. Любая
                    привычка, от которой хочешь избавиться, отмечается одним
                    кликом — «сегодня продержался».
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Принципы */}
        <section className="border-t border-border/40">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
              Что внутри
            </h2>
            <p className="text-muted-foreground mb-10">
              Каждая функция — из книги «Атомные привычки». Никакого лишнего.
            </p>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <Card className="h-full border-border/50 hover:border-border transition-colors">
                    <CardContent className="pt-6">
                      <div className={`flex size-10 items-center justify-center rounded-lg mb-4 ${f.bg} ${f.color}`}>
                        <f.icon className="size-5" />
                      </div>
                      <h3 className="font-semibold mb-1.5">{f.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {f.desc}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Цитата */}
        <section className="border-t border-border/40 bg-muted/20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center">
            <BookOpen className="size-8 text-emerald-500 mx-auto mb-6" />
            <blockquote className="text-2xl sm:text-3xl font-medium leading-snug tracking-tight">
              «Ты не поднимаешься до уровня своих целей.
              <br />
              Ты падаешь до уровня своих систем.»
            </blockquote>
            <p className="mt-4 text-sm text-muted-foreground">
              — Джеймс Клир, «Атомные привычки»
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border/40">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 py-20 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Начни с одной привычки сегодня
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Не пытайся изменить всё сразу. Выбери одно маленькое действие,
              которое хочешь делать каждый день. Через месяц ты не узнаешь себя.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" asChild className="gap-2 text-base">
                <Link href="/register">
                  Создать аккаунт
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-base">
                <Link href="/login">Войти</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 py-6 mt-auto">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center text-xs text-muted-foreground">
          Tracker Habits · Трекер по методу Джеймса Клира · Сделано для всех
        </div>
      </footer>
    </div>
  );
}

const FEATURES = [
  {
    icon: Target,
    title: "Количественная цель",
    desc: "20 страниц, бег 5 км, 2 литра воды. Задай цель — трекер считает прогресс и автоматически отмечает выполнение.",
    color: "text-emerald-500",
    bg: "bg-emerald-500/15",
  },
  {
    icon: CalendarDays,
    title: "Недельная сетка",
    desc: "Последние 7 дней прямо в карточке. Кликаешь на день — отмечаешь. Сегодня подсвечено, будущие дни заблокированы.",
    color: "text-amber-500",
    bg: "bg-amber-500/15",
  },
  {
    icon: TrendingUp,
    title: "Heatmap за год",
    desc: "Сетка 53×7 как в GitHub. Видишь весь год сразу. Пропуски бросаются в глаза — мозг сам хочет заполнить «цепочку».",
    color: "text-teal-500",
    bg: "bg-teal-500/15",
  },
  {
    icon: Flame,
    title: "Streak — серия дней",
    desc: "Сколько дней подряд не прерывал. Один пропуск обнуляет серию. Мотивация не пропускать растёт с каждым днём.",
    color: "text-orange-500",
    bg: "bg-orange-500/15",
  },
  {
    icon: Brain,
    title: "Идентичность",
    desc: "«Я — читатель», «Я — человек, свободный от зависимости». Не цель, а кем ты становишься. Все идентичности — в одном баннере сверху.",
    color: "text-violet-500",
    bg: "bg-violet-500/15",
  },
  {
    icon: Zap,
    title: "Правило 2 минут",
    desc: "Лёгкая стартовая версия привычки: «Открыть книгу и прочитать 1 абзац». Преодолеть сопротивление старта — самое сложное.",
    color: "text-rose-500",
    bg: "bg-rose-500/15",
  },
  {
    icon: Sparkles,
    title: "Вечерняя рефлексия",
    desc: "Три вопроса каждый день: что получилось, что улучшить, что понял о себе. Без рефлексии привычка не закрепляется.",
    color: "text-emerald-500",
    bg: "bg-emerald-500/15",
  },
  {
    icon: CheckCircle2,
    title: "Чек-лист тип",
    desc: "Не каждая привычка измеряется числом. Для отказа от чего-то достаточно «сегодня продержался / не продержался».",
    color: "text-teal-500",
    bg: "bg-teal-500/15",
  },
  {
    icon: Moon,
    title: "Тёмная тема",
    desc: "По умолчанию тёмная — лучше для глаз вечером, когда чаще всего и отмечаешь день. Переключается в один клик.",
    color: "text-amber-500",
    bg: "bg-amber-500/15",
  },
];
