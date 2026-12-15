import { getServerLocale, getServerT } from "@locale/server";
import { appIconBaseFor, appManifestFor, MANIFEST_CONTENT_TYPE, NO_STORE } from "@modules/pwa";

export async function GET(request: Request): Promise<Response> {
  const locale = await getServerLocale();
  const t = await getServerT(locale);
  const iconBase = await appIconBaseFor(request).catch((error: unknown) => {
    console.error("App icon key lookup failed:", error);
    return null;
  });
  return new Response(JSON.stringify(appManifestFor(t, locale, iconBase)), {
    headers: { "Content-Type": MANIFEST_CONTENT_TYPE, "Cache-Control": NO_STORE },
  });
}

export const dynamic = "force-dynamic";
