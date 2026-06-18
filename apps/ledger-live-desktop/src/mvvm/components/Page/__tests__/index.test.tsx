import React from "react";
import { render, screen } from "tests/testSetup";
import { useRefreshAccountsOrderingEffect } from "~/renderer/actions/general";
import { PageView } from "../PageView";

// Only mock TopBar components to verify which one is rendered
jest.mock("~/renderer/components/TopBar", () => ({
  __esModule: true,
  default: () => <div data-testid="classic-topbar">ClassicTopBar</div>,
}));

jest.mock("LLD/components/TopBar", () => ({
  __esModule: true,
  default: () => <div data-testid="wallet40-topbar">Wallet40TopBar</div>,
}));

jest.mock("~/renderer/actions/general", () => ({
  useRefreshAccountsOrderingEffect: jest.fn(),
}));

const mockedUseRefreshAccountsOrderingEffect = jest.mocked(useRefreshAccountsOrderingEffect);

jest.mock("LLD/components/RightPanel", () => ({
  __esModule: true,
  default: () => null,
}));

describe("PageView - TopBar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const defaultProps = {
    pageScrollerRef: jest.fn(),
    isScrollUpButtonVisible: false,
    isScrollAtUpperBound: true,
    isWallet40Enabled: false,
    shouldDisplayWallet40MainNav: false,
    shouldDisplayBrazePlacement: false,
    pathname: "/dashboard",
    onClickScrollUp: jest.fn(),
    shouldRenderRightPanel: false,
  };

  it("renders ClassicTopBar when shouldDisplayWallet40MainNav is false", () => {
    render(
      <PageView {...defaultProps} shouldDisplayWallet40MainNav={false}>
        <div>Test Content</div>
      </PageView>,
      {
        initialState: {
          application: { hasPassword: false },
          accounts: [],
          settings: { discreetMode: false },
        },
      },
    );

    expect(screen.getByTestId("classic-topbar")).toBeVisible();
    expect(screen.queryByTestId("wallet40-topbar")).toBeNull();
  });

  it("renders Wallet40TopBar when shouldDisplayWallet40MainNav is true", () => {
    render(
      <PageView {...defaultProps} isWallet40Enabled={true} shouldDisplayWallet40MainNav={true}>
        <div>Test Content</div>
      </PageView>,
      {
        initialState: {
          application: { hasPassword: false },
          accounts: [],
          settings: { discreetMode: false },
        },
      },
    );

    expect(screen.getByTestId("wallet40-topbar")).toBeVisible();
    expect(screen.queryByTestId("classic-topbar")).toBeNull();
  });
});

describe("PageView - portfolio account ordering", () => {
  const defaultProps = {
    pageScrollerRef: jest.fn(),
    isScrollUpButtonVisible: false,
    isScrollAtUpperBound: true,
    isWallet40Enabled: false,
    shouldDisplayWallet40MainNav: false,
    onClickScrollUp: jest.fn(),
    shouldRenderRightPanel: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("refreshes accounts ordering on dashboard when Braze placement is disabled", () => {
    render(
      <PageView {...defaultProps} pathname="/" shouldDisplayBrazePlacement={false}>
        <div>Test Content</div>
      </PageView>,
    );

    expect(mockedUseRefreshAccountsOrderingEffect).toHaveBeenCalledWith({ onMount: true });
  });

  it("skips accounts ordering refresh on dashboard when Braze placement is enabled", () => {
    render(
      <PageView {...defaultProps} pathname="/" shouldDisplayBrazePlacement={true}>
        <div>Test Content</div>
      </PageView>,
    );

    expect(mockedUseRefreshAccountsOrderingEffect).not.toHaveBeenCalled();
  });

  it("skips accounts ordering refresh on non-portfolio routes", () => {
    render(
      <PageView {...defaultProps} pathname="/market" shouldDisplayBrazePlacement={false}>
        <div>Test Content</div>
      </PageView>,
    );

    expect(mockedUseRefreshAccountsOrderingEffect).not.toHaveBeenCalled();
  });
});
