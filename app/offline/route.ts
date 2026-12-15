import { getServerLocale, getServerT } from "@locale/server";
import { NO_STORE, OFFLINE_CONTENT_TYPE, OFFLINE_PALETTE, offlinePageHtml } from "@modules/pwa";

export async function GET(): Promise<Response> {
  const locale = await getServerLocale();
  const t = await getServerT(locale);
  return new Response(offlinePageHtml(t, locale, OFFLINE_PALETTE), {
    headers: { "Content-Type": OFFLINE_CONTENT_TYPE, "Cache-Control": NO_STORE },
  });
}

export const dynamic = "force-dynamic";
