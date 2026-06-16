import { saveSettings, setDismissedContentCards } from "~/renderer/actions/settings";
import { setGenericAwarenessModalContentCards } from "~/renderer/reducers/genericAwarenessModalSlice";
import type { AppDispatch } from "~/state-manager/configureStore";
import createStore from "~/state-manager/configureStore";
import {
  APP_START_CAMPAIGN_ID,
  CAROUSEL_CAMPAIGN_ID,
  carouselCampaignCard,
  appStartFeatureIntroCard,
} from "LLD/features/GenericAwarenessModal/testUtils/fixtures";
import {
  clearDevGenericAwarenessModalCards,
  setDevGenericAwarenessModalCards,
} from "./devCardsStore";
import { clearGamDismissedContentCards, syncDevCardsToRedux } from "./applyDevCardsToStore";

describe("syncDevCardsToRedux", () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    clearDevGenericAwarenessModalCards();
  });

  it("should hydrate banner dev cards on launch without APP_START cards or dismiss reset", () => {
    const store = createStore({});
    store.dispatch(saveSettings({ developerMode: true }));
    store.dispatch(
      setDismissedContentCards({ id: APP_START_CAMPAIGN_ID, timestamp: Date.now() }),
    );
    setDevGenericAwarenessModalCards([appStartFeatureIntroCard, carouselCampaignCard]);

    (store.dispatch as AppDispatch)(syncDevCardsToRedux({ excludeAppStart: true }));

    expect(store.getState().genericAwarenessModal.contentCards).toEqual([carouselCampaignCard]);
    expect(store.getState().settings.dismissedContentCards).toHaveProperty(APP_START_CAMPAIGN_ID);
  });

  it("should no-op launch hydration when only APP_START dev cards are saved", () => {
    const store = createStore({});
    store.dispatch(saveSettings({ developerMode: true }));
    store.dispatch(setGenericAwarenessModalContentCards([carouselCampaignCard]));
    setDevGenericAwarenessModalCards([appStartFeatureIntroCard]);

    (store.dispatch as AppDispatch)(syncDevCardsToRedux({ excludeAppStart: true }));

    expect(store.getState().genericAwarenessModal.contentCards).toEqual([carouselCampaignCard]);
  });

  it("should sync APP_START dev cards and clear dismiss when explicitly saving from dev tool", () => {
    const store = createStore({});
    store.dispatch(saveSettings({ developerMode: true }));
    store.dispatch(
      setDismissedContentCards({ id: APP_START_CAMPAIGN_ID, timestamp: Date.now() }),
    );
    setDevGenericAwarenessModalCards([appStartFeatureIntroCard, carouselCampaignCard]);

    (store.dispatch as AppDispatch)(syncDevCardsToRedux());

    expect(store.getState().genericAwarenessModal.contentCards).toEqual([
      appStartFeatureIntroCard,
      carouselCampaignCard,
    ]);
    expect(store.getState().settings.dismissedContentCards).not.toHaveProperty(APP_START_CAMPAIGN_ID);
    expect(store.getState().settings.dismissedContentCards).not.toHaveProperty(CAROUSEL_CAMPAIGN_ID);
  });
});

describe("clearGamDismissedContentCards", () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    clearDevGenericAwarenessModalCards();
  });

  it("should remove GAM dismissed ids but keep classic content card dismissals", () => {
    const store = createStore({});
    store.dispatch(saveSettings({ developerMode: true }));
    store.dispatch(
      setDismissedContentCards({ id: APP_START_CAMPAIGN_ID, timestamp: Date.now() }),
    );
    store.dispatch(setDismissedContentCards({ id: "top_wallet_promo", timestamp: Date.now() }));
    store.dispatch(setGenericAwarenessModalContentCards([carouselCampaignCard]));

    (store.dispatch as AppDispatch)(clearGamDismissedContentCards());

    expect(store.getState().settings.dismissedContentCards).not.toHaveProperty(APP_START_CAMPAIGN_ID);
    expect(store.getState().settings.dismissedContentCards).toHaveProperty("top_wallet_promo");
  });

  it("should restore cleared APP_START dev cards to the store", () => {
    const store = createStore({});
    store.dispatch(saveSettings({ developerMode: true }));
    store.dispatch(
      setDismissedContentCards({ id: APP_START_CAMPAIGN_ID, timestamp: Date.now() }),
    );
    setDevGenericAwarenessModalCards([appStartFeatureIntroCard]);

    (store.dispatch as AppDispatch)(clearGamDismissedContentCards());

    expect(store.getState().settings.dismissedContentCards).not.toHaveProperty(APP_START_CAMPAIGN_ID);
    expect(store.getState().genericAwarenessModal.contentCards).toEqual([appStartFeatureIntroCard]);
  });

  it("should no-op when no GAM dismissed ids exist", () => {
    const store = createStore({});
    store.dispatch(saveSettings({ developerMode: true }));
    store.dispatch(setDismissedContentCards({ id: "top_wallet_promo", timestamp: Date.now() }));

    (store.dispatch as AppDispatch)(clearGamDismissedContentCards());

    expect(store.getState().settings.dismissedContentCards).toEqual({ top_wallet_promo: expect.any(Number) });
  });
});
