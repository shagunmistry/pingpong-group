"use client";

import { track } from "@vercel/analytics";
import type { ReactNode } from "react";

export default function TrackedLink({
  href,
  className,
  event,
  properties,
  children,
}: {
  href: string;
  className?: string;
  event: string;
  properties?: Record<string, string | number | boolean | null>;
  children: ReactNode;
}) {
  return (
    <a className={className} href={href} onClick={() => track(event, properties)}>
      {children}
    </a>
  );
}
