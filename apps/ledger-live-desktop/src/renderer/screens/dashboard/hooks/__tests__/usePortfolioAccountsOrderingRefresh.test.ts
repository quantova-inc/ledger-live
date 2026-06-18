import { renderHook } from "tests/testSetup";
import { useRefreshAccountsOrderingEffect } from "~/renderer/actions/general";
import { usePortfolioAccountsOrderingRefresh } from "../usePortfolioAccountsOrderingRefresh";

jest.mock("~/renderer/actions/general", () => ({
  ...jest.requireActual("~/renderer/actions/general"),
  useRefreshAccountsOrderingEffect: jest.fn(),
}));

const mockedUseRefreshAccountsOrderingEffect = jest.mocked(useRefreshAccountsOrderingEffect);

describe("usePortfolioAccountsOrderingRefresh", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("refreshes accounts ordering when the portfolio opens", () => {
    renderHook(() => usePortfolioAccountsOrderingRefresh());

    expect(mockedUseRefreshAccountsOrderingEffect).toHaveBeenCalledWith({ onMount: true });
  });
});
