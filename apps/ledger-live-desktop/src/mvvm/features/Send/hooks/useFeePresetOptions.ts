import { useMemo, useRef } from "react";
import type { Transaction } from "@ledgerhq/live-common/generated/types";
import type { CryptoOrTokenCurrency } from "@ledgerhq/types-cryptoassets";
import { sendFeatures } from "@ledgerhq/live-common/bridge/descriptor/send/features";
import type { FeePresetOption as DescriptorFeePresetOption } from "@ledgerhq/live-common/bridge/descriptor/types";
import isEqual from "lodash/isEqual";

export type FeePresetOption = DescriptorFeePresetOption;

export function useFeePresetOptions(
  currency: CryptoOrTokenCurrency | undefined,
  transaction: Transaction,
): readonly FeePresetOption[] {
  const lastStableValueRef = useRef<unknown>(null);
  const stability = useMemo(() => sendFeatures.getFeePresetOptionsStability(currency), [currency]);
  const currentStableValue = stability?.getValue(transaction) ?? null;

  if (currentStableValue !== null && !isEqual(lastStableValueRef.current, currentStableValue)) {
    lastStableValueRef.current = currentStableValue;
  }

  const effectiveTransaction = useMemo(() => {
    if (!stability) return transaction;
    const value = currentStableValue ?? lastStableValueRef.current;
    if (value === null) return transaction;
    const patch = stability.buildPatch(transaction, value);
    return patch ? { ...transaction, ...patch } : transaction;
  }, [currentStableValue, stability, transaction]);

  return useMemo(
    () => sendFeatures.getFeePresetOptions(currency, effectiveTransaction),
    [currency, effectiveTransaction],
  );
}
