import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { httpLink } from "@trpc/client";
import type { ReactNode } from "react";
import superjson from "superjson";
import { beforeEach, describe, expect, it } from "vitest";

import { builtinWidgetInput } from "@hooks/api/queries/widgets/helpers";
import { useBuiltinWidgetData } from "@hooks/api/queries/widgets/useBuiltinWidgetData";
import { trpc } from "@utils/trpc";

import { useDiscardArtists } from "../useArtistDiscards";

const TIME_ZONE = "UTC";
const server = { own: 0, other: 0 };

function builtinOf(url: URL): string | undefined {
  const raw = url.searchParams.get("input");
  return raw === null ? undefined : superjson.parse<{ builtin?: string }>(raw).builtin;
}

function answer(data: unknown): Promise<Response> {
  const body = JSON.stringify({ result: { data: superjson.serialize(data) } });
  return Promise.resolve(new Response(body, { status: 200, headers: { "content-type": "application/json" } }));
}

function widgetServer(input: RequestInfo | URL): Promise<Response> {
  const url = new URL(String(input));
  if (url.pathname.endsWith("widgets.discardArtists")) return answer({ discarded: 1 });
  if (builtinOf(url) === "artistsNext") server.own += 1;
  else server.other += 1;
  return answer(null);
}

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const client = trpc.createClient({
    links: [httpLink({ url: "http://localhost/api/v1/trpc", transformer: superjson, fetch: widgetServer })],
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <trpc.Provider client={client} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </trpc.Provider>
    );
  };
}

beforeEach(() => {
  server.own = 0;
  server.other = 0;
});

describe("refreshing after a discard over the real tRPC query keys", () => {
  it("refetches the discarding widget once, and the others too", async () => {
    const own = builtinWidgetInput("artistsNext", TIME_ZONE);
    const { result } = renderHook(
      () => ({
        own: useBuiltinWidgetData("artistsNext", TIME_ZONE),
        other: useBuiltinWidgetData("continueListening", TIME_ZONE),
        discard: useDiscardArtists(own),
      }),
      { wrapper: createWrapper() }
    );
    await waitFor(() => expect(result.current.own.isSuccess && result.current.other.isSuccess).toBe(true));
    expect(server).toEqual({ own: 1, other: 1 });

    await act(async () => {
      await result.current.discard.mutateAsync({ ids: ["artist-1"] });
    });

    expect(server.own).toBe(2);
    await waitFor(() => expect(server.other).toBe(2));
  });
});
