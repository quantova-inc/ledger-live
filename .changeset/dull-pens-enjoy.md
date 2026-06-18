---
"@ledgerhq/types-live": patch
"ledger-live-desktop": patch
"@ledgerhq/live-common": patch
"@shared/feature-flags": patch
"@ledgerhq/wallet-api-exchange-module": minor
---

Added swapEntryPoint tracking field and ptxSwapLiveAppOnAsset feature flag.

BREAKING (`@ledgerhq/wallet-api-exchange-module`): removed top-level `isEmbedded` from
ExchangeStartSwapParams and ExchangeSwapParams. Then passed as
`meta: { isEmbedded, swapEntryPoint }` instead.
