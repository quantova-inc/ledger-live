import { getMainAccount } from "../../../../account/index";
import type { FlowEffect } from "../../../../bridge/descriptor/types";

/**
 * Synchronizes the EVM gas options (slow/medium/fast presets) onto the transaction.
 *
 * The gas computation itself is pure blockchain logic owned by the coin-module:
 * `bridge.prepareTransaction` runs `estimateFees`, which queries the gas tracker and
 * returns the presets, and `genericPrepareTransaction` surfaces them as
 * `transaction.gasOptions`. This effect only reads that prepared value and forwards it
 * as an opaque patch.
 *
 * It carries no UI logic: the generic `useFlowEffects` runner owns triggering,
 * dedup/idempotency and patch application, and resolves the bridge lazily
 * (`getAccountBridge` -> `loadSetupForFamily`), so the UI never imports `coin-evm`.
 */
export const syncGasOptionsEffect: FlowEffect = {
  id: "syncGasOptions",
  run: async ({ account, parentAccount, transaction, bridge }) => {
    const mainAccount = getMainAccount(account, parentAccount ?? undefined);
    const prepared = await bridge.prepareTransaction(mainAccount, transaction);
    const gasOptions = (prepared as { gasOptions?: unknown }).gasOptions;
    return gasOptions ? { gasOptions } : null;
  },
};
