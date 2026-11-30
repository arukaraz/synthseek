import { trpc } from "@utils/trpc";

export function useInternetRadioStations(enabled = true) {
  return trpc.internetRadio.list.useQuery(undefined, { enabled });
}
