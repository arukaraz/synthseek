"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { revealAcross } from "@utils/scroll-within";
import { integrationTab, integrationTabCount, integrationTabUnderline, integrationTabsBar } from "../styles";
import { AttentionDot } from "./AttentionDot";
import type { SettingsTabsProps } from "./types";

export function SettingsTabs({ items, ariaLabel }: SettingsTabsProps) {
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);
  const activeTab = useRef<HTMLAnchorElement>(null);
  const stripContents = items.map((item) => `${item.label}:${item.count ?? 0}:${String(item.attention)}`).join("|");

  useEffect(() => {
    if (bar.current !== null && activeTab.current !== null) revealAcross(activeTab.current, bar.current);
  }, [pathname, stripContents]);

  return (
    <nav ref={bar} aria-label={ariaLabel} className={integrationTabsBar()}>
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            ref={active ? activeTab : undefined}
            href={item.href}
            prefetch
            aria-current={active ? "page" : undefined}
            className={integrationTab({ active })}
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
            {item.count !== undefined && item.count > 0 ? (
              <span className={integrationTabCount()}>{item.count}</span>
            ) : null}
            {item.attention ? <AttentionDot /> : null}
            {active ? <motion.span layoutId="settings-tab-underline" className={integrationTabUnderline()} /> : null}
          </Link>
        );
      })}
    </nav>
  );
}
