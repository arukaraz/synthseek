import { appIconBaseFor, appleTouchIconPath, NO_STORE } from "@modules/pwa";

export async function GET(request: Request): Promise<Response> {
  const iconBase = await appIconBaseFor(request).catch((error: unknown) => {
    console.error("App icon key lookup failed:", error);
    return null;
  });
  return new Response(null, {
    status: 302,
    headers: { Location: appleTouchIconPath(iconBase), "Cache-Control": NO_STORE },
  });
}

export const dynamic = "force-dynamic";
