"use client";

import { Ticket } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ticketLink } from "./styles";
import type { TicketLinkProps } from "./types";

export function TicketLink({ url, artistName, date, compact = false }: TicketLinkProps) {
  const { t } = useTranslation("follows");
  if (url === null) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={ticketLink({ compact })}
      aria-label={t("shows.ticketsFor", { artist: artistName, date })}
    >
      <Ticket aria-hidden />
      {compact ? null : t("shows.tickets")}
    </a>
  );
}
