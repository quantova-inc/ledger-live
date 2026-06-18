import { useRefreshAccountsOrderingEffect } from "~/renderer/actions/general";

/**
 * Re-sorts accounts when the portfolio opens so balance-based ordering reflects
 * the latest countervalues. Single entry point for dashboard (Wallet40 and legacy).
 */
export function usePortfolioAccountsOrderingRefresh() {
  useRefreshAccountsOrderingEffect({ onMount: true });
}
