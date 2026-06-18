/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { renderHook } from "tests/testSetup";
import type { Transaction } from "@ledgerhq/live-common/generated/types";
import { sendFeatures } from "@ledgerhq/live-common/bridge/descriptor/send/features";
import { useFeePresetOptions } from "../useFeePresetOptions";

jest.mock("@ledgerhq/live-common/bridge/descriptor/send/features", () => ({
  sendFeatures: {
    getFeePresetOptions: jest.fn(() => []),
    getFeePresetOptionsStability: jest.fn(() => null),
  },
}));

const mockedSendFeatures = jest.mocked(sendFeatures);

function createTransaction(params?: { presetSource?: unknown }): Transaction {
  return {
    family: "test",
    recipient: "0xrecipient",
    presetSource: params?.presetSource,
  } as unknown as Transaction;
}

describe("useFeePresetOptions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("passes through the transaction as-is when no stability config is provided", () => {
    const tx = { family: "bitcoin" } as unknown as Transaction;

    renderHook(() => useFeePresetOptions(undefined, tx));

    expect(mockedSendFeatures.getFeePresetOptions).toHaveBeenCalledWith(undefined, tx);
  });

  it("keeps the last stable descriptor value when the current value is missing", () => {
    const firstPresetSource = { slow: 1, medium: 2, fast: 3 };
    const tx1 = createTransaction({ presetSource: firstPresetSource });
    const tx2 = createTransaction({ presetSource: null });
    mockedSendFeatures.getFeePresetOptionsStability.mockReturnValue({
      getValue: transaction => (transaction as { presetSource?: unknown }).presetSource ?? null,
      buildPatch: (_transaction, value) => ({ presetSource: value }),
    });

    const { rerender } = renderHook(({ tx }) => useFeePresetOptions(undefined, tx), {
      initialProps: { tx: tx1 },
    });

    expect(mockedSendFeatures.getFeePresetOptions).toHaveBeenCalledTimes(1);
    const firstCallTx = mockedSendFeatures.getFeePresetOptions.mock.calls[0]?.[1] as Transaction;
    const firstCallTxWithPresetSource = firstCallTx as unknown as Transaction & {
      presetSource: Record<string, unknown>;
    };
    expect(firstCallTxWithPresetSource.presetSource).toBe(firstPresetSource);

    rerender({ tx: tx2 });

    expect(mockedSendFeatures.getFeePresetOptions).toHaveBeenCalledTimes(2);
    const secondCallTx = mockedSendFeatures.getFeePresetOptions.mock.calls[1]?.[1] as Transaction;
    const secondCallTxWithPresetSource = secondCallTx as unknown as Transaction & {
      presetSource: Record<string, unknown>;
    };
    expect(secondCallTxWithPresetSource.presetSource).toBe(firstPresetSource);
  });
});
