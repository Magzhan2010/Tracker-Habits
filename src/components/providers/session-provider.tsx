"use client";

import { SessionProvider } from "next-auth/react";
import type { ComponentProps } from "react";

export function SessionProviderWrapper({
  children,
}: ComponentProps<typeof SessionProvider>) {
  return <SessionProvider>{children}</SessionProvider>;
}
