import { BigNumber } from "bignumber.js";
import type { SendDescriptor } from "../../../../bridge/descriptor/types";
import { syncGasOptionsEffect } from "./effects";
import { evmCustomFeeConfig, isBigNumber, isRecord } from "./fees";

const EVM_STRATEGIES = ["slow", "medium", "fast"] as const;

function getMaxFeeFromGasOption(maxFeePerGas: unknown, gasPrice: unknown): BigNumber {
  if (isBigNumber(maxFeePerGas)) {
    return maxFeePerGas;
  }
  if (isBigNumber(gasPrice)) {
    return gasPrice;
  }
  return new BigNumber(0);
}

function hasDistinctGasOptions(gasOptions: unknown): boolean {
  if (!isRecord(gasOptions)) return false;
  const values = Object.values(gasOptions);
  if (values.length === 0) return false;
  const firstValue = JSON.stringify(values[0]);
  return values.slice(1).some(value => JSON.stringify(value) !== firstValue);
}

export const evmSendDescriptor: SendDescriptor = {
  inputs: {
    recipientSupportsDomain: true,
  },
  fees: {
    hasPresets: true,
    hasCustom: true,
    presets: {
      bridgeEstimationFallbackPresetIds: EVM_STRATEGIES,
      allowZeroAmountBridgeEstimation: true,
      stability: {
        getValue: transaction => {
          if (!isRecord(transaction)) return null;
          const gasOptions = transaction.gasOptions;
          return hasDistinctGasOptions(gasOptions) ? gasOptions : null;
        },
        buildPatch: (_transaction, value) => ({ gasOptions: value }),
      },
      getOptions: transaction => {
        if (!isRecord(transaction)) {
          return [];
        }

        const gasLimit = transaction.gasLimit;
        const gasOptions = transaction.gasOptions;

        if (!isBigNumber(gasLimit) || !isRecord(gasOptions)) {
          return [];
        }

        const options: { id: string; amount: BigNumber; estimatedMs?: number }[] = [];

        for (const strategy of EVM_STRATEGIES) {
          const gasOption = gasOptions[strategy];
          if (!isRecord(gasOption)) {
            continue;
          }

          const maxFeePerGas = gasOption.maxFeePerGas;
          const gasPrice = gasOption.gasPrice;

          const maxFee = getMaxFeeFromGasOption(maxFeePerGas, gasPrice);
          const estimatedFees = maxFee.times(gasLimit);

          const getEstimatedMs = (strategyType: string): number => {
            if (strategyType === "slow") return 2 * 60 * 1000;
            if (strategyType === "medium") return 30 * 1000;
            return 15 * 1000;
          };

          options.push({
            id: strategy,
            amount: estimatedFees,
            estimatedMs: getEstimatedMs(strategy),
          });
        }

        return options;
      },
    },
    custom: evmCustomFeeConfig,
  },
  amount: {
    effects: [syncGasOptionsEffect],
  },
  selfTransfer: "free",
  errors: {
    userRefusedTransaction: "UserRefusedOnDevice",
  },
};
