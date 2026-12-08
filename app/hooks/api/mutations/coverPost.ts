import { z } from "zod";

const COVER_FIELD = "cover";

const CoverFailureSchema = z.object({ error: z.string() });

export interface CoverRefusal {
  data: { appCode: string | null };
}

export type CoverPostResult = { stored: true } | { stored: false; refusal: CoverRefusal | null };

async function refusalOf(response: Response): Promise<CoverRefusal> {
  try {
    const parsed = CoverFailureSchema.safeParse(await response.json());
    return { data: { appCode: parsed.success ? parsed.data.error : null } };
  } catch {
    return { data: { appCode: null } };
  }
}

export async function postCover(url: string, image: File): Promise<CoverPostResult> {
  try {
    const form = new FormData();
    form.append(COVER_FIELD, image, image.name);
    const response = await fetch(url, { method: "POST", body: form, credentials: "include" });
    if (response.ok) return { stored: true };
    return { stored: false, refusal: await refusalOf(response) };
  } catch {
    return { stored: false, refusal: null };
  }
}
