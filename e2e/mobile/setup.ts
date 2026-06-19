import { device, log } from "detox";
import { launchApp, setupEnvironment } from "./helpers/commonHelpers";
import { sanitizeError } from "@ledgerhq/live-common/e2e/index";
import { close as closeBridge } from "./bridge/server";
import { getEnv, setEnv } from "@ledgerhq/live-env";
import { setAllureDescription } from "./helpers/allure/allure-helper";

const broadcastOriginalValue = getEnv("DISABLE_TRANSACTION_BROADCAST");
setupEnvironment();

beforeAll(
  async () => {
    const port = await launchApp({ resetAppState: true });
    await device.reverseTcpPort(8081);
    await device.reverseTcpPort(port);
    await device.reverseTcpPort(52619); // To allow the android emulator to access the dummy app
    setAllureDescription();
  },
  process.env.CI ? 150_000 : 120_000,
);

afterAll(
  async () => {
    if (process.env.CI) {
      setEnv("DISABLE_TRANSACTION_BROADCAST", broadcastOriginalValue);

      //   try {
      //     if (await IsIdPresent(app.common.walletApiWebview, 500)) {
      //       // workaround: open modular drawer blocks the portfolio deeplink - background app first
      //       await device.sendToHome();
      //       await app.portfolio.openViaDeeplink(5_000);
      //     }
      //     await device.terminateApp();
      //   } catch (e) {
      //     log.warn(`setup afterAll terminateApp failed: ${sanitizeError(e)}`);
      //   }
    }

    try {
      await app.common.removeSpeculos();
    } catch (e) {
      log.warn(`setup afterAll removeSpeculos failed: ${sanitizeError(e)}`);
    }

    try {
      closeBridge();
    } catch (e) {
      log.warn(`setup afterAll closeBridge failed: ${sanitizeError(e)}`);
    }
  },
  process.env.CI ? 60_000 : 30_000,
);
