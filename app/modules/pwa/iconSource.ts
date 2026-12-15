import { API_URL } from "@utils/env";
import { clientAddressHeaders } from "@utils/proxy-headers";
import { z } from "zod";

import {
  APP_ICON_KEY_DIGITS,
  APP_ICON_KEY_LENGTH,
  APP_ICON_LOOKUP_TIMEOUT_MS,
  APP_ICON_SOURCE_PATH,
} from "./constants";

const AppIconKeySchema = z.object({
  key: z
    .string()
    .length(APP_ICON_KEY_LENGTH)
    .refine((key) => Array.from(key).every((digit) => APP_ICON_KEY_DIGITS.includes(digit))),
});

export async function appIconBaseFor(request: Request): Promise<string | null> {
  const cookie = request.headers.get("cookie");
  if (!cookie) return null;
  const response = await fetch(`${API_URL}${APP_ICON_SOURCE_PATH}`, {
    headers: { cookie, ...clientAddressHeaders(request.headers) },
    cache: "no-store",
    signal: AbortSignal.timeout(APP_ICON_LOOKUP_TIMEOUT_MS),
  });
  if (!response.ok) return null;
  const parsed = AppIconKeySchema.safeParse(await response.json());
  return parsed.success ? `${APP_ICON_SOURCE_PATH}/${parsed.data.key}` : null;
}
