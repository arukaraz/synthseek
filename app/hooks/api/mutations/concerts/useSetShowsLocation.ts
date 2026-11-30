import { errorToast } from "@modules/errors";
import { trpc } from "@utils/trpc";

export function useSetShowsLocation() {
  const utils = trpc.useUtils();

  return trpc.concerts.setLocation.useMutation({
    onSuccess: (location) => {
      utils.concerts.location.setData(undefined, location);
    },
    onError: (error) => errorToast(error),
    onSettled: () => {
      void utils.concerts.location.invalidate();
      void utils.concerts.calendar.invalidate();
      void utils.concerts.forArtist.invalidate();
    },
  });
}
