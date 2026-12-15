import { getServerLocale, getServerT } from "@locale/server";
import { appManifestFor, MANIFEST_CONTENT_TYPE, NO_STORE } from "@modules/pwa";

export async function GET(): Promise<Response> {
  const locale = await getServerLocale();
  const t = await getServerT(locale);
  return new Response(JSON.stringify(appManifestFor(t, locale)), {
    headers: { "Content-Type": MANIFEST_CONTENT_TYPE, "Cache-Control": NO_STORE },
  });
}

export const dynamic = "force-dynamic";
