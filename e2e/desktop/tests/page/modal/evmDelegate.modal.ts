import { expect } from "@playwright/test";
import { Modal } from "tests/component/modal.component";
import { step } from "tests/misc/reporters/step";

export class EvmDelegateModal extends Modal {
  private earnRewardsEmptyStateButton = this.page.getByTestId("evm-earn-rewards-button");
  private rewardsInfoContinueButton = this.page.getByTestId("modal-continue-button");
  private validatorList = this.page.getByTestId("validator-list");
  private delegateContinueButton = this.page.locator("#delegate-continue-button");
  private amountField = this.page.getByTestId("modal-amount-field");
  private amountContinueButton = this.page.locator("#send-amount-continue-button");
  private deviceActionLoader = this.page.getByTestId("device-action-loader");

  @step("Start EVM delegation flow from account empty state")
  async startFromEmptyState() {
    await this.earnRewardsEmptyStateButton.scrollIntoViewIfNeeded();
    await expect(this.earnRewardsEmptyStateButton).toBeVisible();
    await this.earnRewardsEmptyStateButton.click();
  }

  @step("Continue from EVM rewards info modal")
  async continueFromRewardsInfo() {
    await expect(this.rewardsInfoContinueButton).toBeVisible();
    await this.rewardsInfoContinueButton.click();
  }

  @step("Wait for the validator list to be visible")
  async waitForValidatorListVisible() {
    await expect(this.validatorList).toBeVisible();
  }

  @step("Continue from the validator step (first validator is auto-selected)")
  async continueValidatorStep() {
    await expect(this.delegateContinueButton).toBeEnabled();
    await this.delegateContinueButton.click();
  }

  @step("Fill delegation amount $0 and continue")
  async setAmountAndContinue(amount: string) {
    await this.amountField.fill(amount);
    await expect(this.amountContinueButton).toBeEnabled();
    await this.amountContinueButton.click();
  }

  @step("Expect device validation (connect device) screen to be displayed")
  async expectDeviceValidationScreen() {
    await expect(this.deviceActionLoader).toBeVisible();
  }
}
