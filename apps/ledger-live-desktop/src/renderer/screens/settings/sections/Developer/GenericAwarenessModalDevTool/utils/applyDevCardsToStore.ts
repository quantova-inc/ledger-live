import type { GenericAwarenessModalContentCard } from "@ledgerhq/live-common/genericAwarenessModal";
import { openGenericAwarenessModalDialog } from "LLD/features/GenericAwarenessModal/genericAwarenessModalDialog";
import { isAppStartContentCardId } from "LLD/features/GenericAwarenessModal/utils/isAppStartContentCardId";
import { removeDismissedContentCards } from "~/renderer/actions/settings";
import {
  getGamDismissedCampaignIds,
  setGenericAwarenessModalContentCards,
} from "~/renderer/reducers/genericAwarenessModalSlice";
import type { State } from "~/renderer/reducers";
import { developerModeSelector, dismissedContentCardsSelector } from "~/renderer/reducers/settings";
import type { AppDispatch } from "~/state-manager/configureStore";
import { getDevGenericAwarenessModalCards } from "./devCardsStore";

export type SyncDevCardsToReduxOptions = {
  /** Skips APP_START dev cards and leaves their dismiss state untouched (launch hydration). */
  excludeAppStart?: boolean;
};

const isDevGenericAwarenessModalQaEnabled = (getState: () => State): boolean =>
  developerModeSelector(getState());

const getDismissedCampaignIdsToClear = (
  contentCards: readonly GenericAwarenessModalContentCard[],
  dismissedContentCards: Readonly<Record<string, number>>,
): string[] => contentCards.map(card => card.id).filter(id => id in dismissedContentCards);

const applyContentCardsToStore =
  (contentCards: GenericAwarenessModalContentCard[], options?: SyncDevCardsToReduxOptions) =>
  (dispatch: AppDispatch, getState: () => State) => {
    const dismissedContentCards = dismissedContentCardsSelector(getState()) ?? {};
    const dismissedCampaignIdsToClear = getDismissedCampaignIdsToClear(
      contentCards,
      dismissedContentCards,
    ).filter(id => !(options?.excludeAppStart && isAppStartContentCardId(id)));

    if (dismissedCampaignIdsToClear.length > 0) {
      dispatch(removeDismissedContentCards({ ids: dismissedCampaignIdsToClear }));
    }

    dispatch(setGenericAwarenessModalContentCards(contentCards));
  };

const getDevCardsForRedux = (options?: SyncDevCardsToReduxOptions) => {
  const devCards = getDevGenericAwarenessModalCards();
  if (!options?.excludeAppStart) {
    return devCards;
  }
  return devCards.filter(card => !isAppStartContentCardId(card.id));
};

export const syncDevCardsToRedux =
  (options?: SyncDevCardsToReduxOptions) => (dispatch: AppDispatch, getState: () => State) => {
    if (!isDevGenericAwarenessModalQaEnabled(getState)) {
      return;
    }

    const devCards = getDevCardsForRedux(options);
    if (devCards.length === 0) {
      return;
    }

    applyContentCardsToStore(devCards, options)(dispatch, getState);
  };

/** Clears GAM-related entries from settings.dismissedContentCards (QA only). */
export const clearGamDismissedContentCards =
  () => (dispatch: AppDispatch, getState: () => State) => {
    if (!isDevGenericAwarenessModalQaEnabled(getState)) {
      return;
    }

    const state = getState();
    const ids = getGamDismissedCampaignIds(
      state.genericAwarenessModal.contentCards,
      dismissedContentCardsSelector(state),
    );
    if (ids.length === 0) {
      return;
    }

    dispatch(removeDismissedContentCards({ ids }));

    const clearedAppStartDevCards = getDevGenericAwarenessModalCards().filter(
      card => ids.includes(card.id) && isAppStartContentCardId(card.id),
    );
    if (clearedAppStartDevCards.length === 0) {
      return;
    }

    const storedIds = new Set(state.genericAwarenessModal.contentCards.map(card => card.id));
    const cardsToRestore = clearedAppStartDevCards.filter(card => !storedIds.has(card.id));
    if (cardsToRestore.length === 0) {
      return;
    }

    dispatch(
      setGenericAwarenessModalContentCards([
        ...state.genericAwarenessModal.contentCards,
        ...cardsToRestore,
      ]),
    );
  };

export const replaceDevCardsInRedux =
  (cards: GenericAwarenessModalContentCard[]) => (dispatch: AppDispatch, getState: () => State) => {
    if (!isDevGenericAwarenessModalQaEnabled(getState)) {
      return;
    }

    applyContentCardsToStore(cards)(dispatch, getState);
  };

/** Syncs dev cards to Redux, then opens the modal for the given campaign id. */
export const previewDevGenericAwarenessModalCard =
  (campaignId: string) => (dispatch: AppDispatch, getState: () => State) => {
    if (!isDevGenericAwarenessModalQaEnabled(getState)) {
      return;
    }

    applyContentCardsToStore(getDevGenericAwarenessModalCards())(dispatch, getState);
    openGenericAwarenessModalDialog({ campaignId })(dispatch, getState);
  };
