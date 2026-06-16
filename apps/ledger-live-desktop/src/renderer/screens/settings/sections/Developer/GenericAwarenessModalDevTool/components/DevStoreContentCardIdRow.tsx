import React from "react";
import type { GenericAwarenessModalContentCardIdStatus } from "~/renderer/reducers/genericAwarenessModalSlice";
import { COPY } from "../utils/copy";

type DevStoreContentCardIdRowProps = {
  entry: GenericAwarenessModalContentCardIdStatus;
};

export const DevStoreContentCardIdRow = ({ entry }: DevStoreContentCardIdRowProps) => (
  <li className="rounded-md border border-muted-subtle bg-canvas px-8 py-4">
    <span className="body-3 font-mono text-muted">{entry.id}</span>
    {entry.dismissed ? (
      <span className="body-3 ml-2 text-muted">({COPY.storeCardDismissed})</span>
    ) : null}
  </li>
);
