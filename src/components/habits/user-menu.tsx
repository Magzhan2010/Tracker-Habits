"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, LayoutDashboard, LogOut, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

interface UserMenuProps {
  variant?: "dashboard" | "profile";
}

export function UserMenu({ variant = "dashboard" }: UserMenuProps) {
  const { data: session, status } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Пока сессия грузится — рисуем заглушку
  if (status === "loading") {
    return <div className="size-9 rounded-full bg-muted animate-pulse" />;
  }

  // Не авторизован — показываем кнопку входа
  if (!session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/login")}
          className="hidden sm:inline-flex"
        >
          Войти
        </Button>
        <Button size="sm" onClick={() => router.push("/register")}>
          Начать
        </Button>
      </div>
    );
  }

  const name = session.user.name || session.user.email || "Я";
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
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

      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="size-9 rounded-full p-0"
            aria-label="Меню профиля"
          >
            <Avatar className="size-9">
              <AvatarFallback className="bg-emerald-500/15 text-emerald-500 text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{name}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {session.user.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {variant !== "dashboard" ? (
            <DropdownMenuItem onClick={() => router.push("/dashboard")}>
              <LayoutDashboard className="size-4 mr-2" />
              Трекер
            </DropdownMenuItem>
          ) : null}
          {variant !== "profile" ? (
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <User className="size-4 mr-2" />
              Профиль и статистика
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="size-4 mr-2" />
            Выйти
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

// Линк-версия для лендинга (возвращает на login если не залогинен)
export function LandingAuthButton() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return <div className="h-9 w-24 rounded-md bg-muted/40 animate-pulse" />;
  }

  if (session?.user) {
    return (
      <Button size="sm" onClick={() => router.push("/dashboard")}>
        Мой трекер
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push("/login")}
        className="hidden sm:inline-flex"
      >
        Войти
      </Button>
      <Button size="sm" onClick={() => router.push("/register")}>
        Начать бесплатно
      </Button>
    </div>
  );
}
