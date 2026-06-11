import { test } from "tests/fixtures/common";
import { Team } from "@ledgerhq/live-common/e2e/enum/Team";
import { Account } from "@ledgerhq/live-common/e2e/enum/Account";
import { Delegate } from "@ledgerhq/live-common/e2e/models/Delegate";
import { liveDataWithAddressCommand } from "@ledgerhq/live-common/e2e/cliCommandsUtils";

const DELEGATION_AMOUNT = "2";
const delegation = new Delegate(Account.SEI_EVM_1, DELEGATION_AMOUNT, "first-available");

test.use({
  teamOwner: Team.COIN_INTEGRATION,
  userdata: "skip-onboarding-with-last-seen-device",
  speculosApp: delegation.account.currency.speculosApp,
  cliCommands: [liveDataWithAddressCommand(delegation.account, { currency: "sei_evm" })],
  featureFlags: {
    evmNativeStaking: {
      enabled: true,
      params: { supportedCurrencyIds: ["sei_evm"] },
    },
  },
});

test.describe("SEI EVM Native Staking - Delegate flow", () => {
  test(
    `[${delegation.account.currency.name}] Delegate: start delegate, validator list shown, validator selected, reach device validation`,
    {
      tag: ["@NanoSP", "@LNS", "@NanoX", "@Stax", "@Flex", "@NanoGen5", "@sei_evm", "@family-evm"],
    },
    async ({ app }) => {
      await app.mainNavigation.openTargetFromMainNavigation("accounts");
      await app.accounts.navigateToAccountByName(delegation.account.accountName);

      // SEI EVM native staking uses the delegation empty-state CTA (not header stake-button,
      // which is filtered out unless the currency is in stakePrograms.list).
      await app.evmDelegate.startFromEmptyState();
      await app.evmDelegate.continueFromRewardsInfo();

      await app.evmDelegate.waitForValidatorListVisible();
      await app.evmDelegate.continueValidatorStep();
      await app.evmDelegate.setAmountAndContinue(DELEGATION_AMOUNT);

      await app.evmDelegate.expectDeviceValidationScreen();
    },
  );
});
