import { streamUploadToApi, uploadUnreachable } from "@api/upload-proxy";
import type { NextRequest } from "next/server";

interface CoverRouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: CoverRouteContext): Promise<Response> {
  const { id } = await context.params;
  try {
    return await streamUploadToApi(request, `/api/v1/local-covers/tracks/${encodeURIComponent(id)}`);
  } catch (error) {
    console.error("Local track cover upload proxy error:", error);
    return uploadUnreachable();
  }
}

export const dynamic = "force-dynamic";
