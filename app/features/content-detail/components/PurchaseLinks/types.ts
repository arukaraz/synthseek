import type { AppRouter } from "@api/__generated__/types";
import type { inferRouterOutputs } from "@trpc/server";

export type PurchaseLink = inferRouterOutputs<AppRouter>["contentDetail"]["albumPurchaseLinks"]["links"][number];

export interface PurchaseLinksProps {
  links: readonly PurchaseLink[];
  onImport?: () => void;
  collapsedLimit?: number;
}
