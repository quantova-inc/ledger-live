import { useRefreshAccountsOrderingEffect } from "~/renderer/actions/general";

export function RefreshAccountsOrderingOnMount() {
  useRefreshAccountsOrderingEffect({ onMount: true });
  return null;
}
