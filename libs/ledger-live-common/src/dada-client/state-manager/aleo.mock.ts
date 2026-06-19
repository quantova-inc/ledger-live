import { RawApiResponse } from "../entities";

function getAleoMockData() {
  return {
    cryptoAssets: {
      aleo: {
        id: "aleo",
        ticker: "ALEO",
        name: "Aleo",
        assetsIds: { aleo: "aleo" },
      },
    },
    networks: {
      aleo: { id: "aleo", name: "Aleo" },
    },
    cryptoOrTokenCurrencies: {
      aleo: {
        type: "crypto_currency" as const,
        id: "aleo",
        name: "Aleo",
        ticker: "ALEO",
        units: [{ code: "ALEO", name: "ALEO", magnitude: 6 }],
        coinType: 683,
        family: "aleo",
        hasTokens: false,
        disableCountervalue: false,
        chainId: null,
        confirmationsNeeded: 6,
        symbol: "ALEO",
        hasSegwit: false,
        hrp: null,
      },
    },
    markets: {
      aleo: {
        price: 1.0,
        marketCap: 1_000_000_000,
        fullyDilutedValuation: 1_500_000_000,
        totalVolume: 50_000_000,
        high24h: 1.1,
        low24h: 0.95,
        priceChange24h: 0.05,
        priceChangePercentage1h: 0.5,
        priceChangePercentage24h: 5.0,
        priceChangePercentage7d: 10.0,
        priceChangePercentage30d: 15.0,
        priceChangePercentage1y: 100.0,
        circulatingSupply: 1_000_000_000,
        allTimeHigh: 2.0,
        allTimeLow: 0.1,
        sparkline: Array.from({ length: 42 }, () => 0.95 + Math.random() * 0.15),
        fetchAt: new Date().toISOString(),
      },
    },
  };
}

export function injectAleoMockData(response: RawApiResponse): RawApiResponse {
  const aleoData = getAleoMockData();
  return {
    ...response,
    cryptoAssets: { ...response.cryptoAssets, ...aleoData.cryptoAssets },
    networks: { ...response.networks, ...aleoData.networks },
    cryptoOrTokenCurrencies: {
      ...response.cryptoOrTokenCurrencies,
      ...aleoData.cryptoOrTokenCurrencies,
    },
    markets: { ...response.markets, ...aleoData.markets },
    currenciesOrder: {
      ...response.currenciesOrder,
      metaCurrencyIds: response.currenciesOrder.metaCurrencyIds.includes("aleo")
        ? response.currenciesOrder.metaCurrencyIds
        : ["aleo", ...response.currenciesOrder.metaCurrencyIds],
    },
  };
}
