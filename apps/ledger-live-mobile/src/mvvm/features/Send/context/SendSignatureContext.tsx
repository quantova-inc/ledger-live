import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

type SendSignatureContextValue = Readonly<{
  isSigning: boolean;
  startSigning: () => void;
  stopSigning: () => void;
}>;

const SendSignatureContext = createContext<SendSignatureContextValue | null>(null);

export function SendSignatureProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [isSigning, setIsSigning] = useState(false);

  const startSigning = useCallback(() => setIsSigning(true), []);
  const stopSigning = useCallback(() => setIsSigning(false), []);

  const value = useMemo<SendSignatureContextValue>(
    () => ({ isSigning, startSigning, stopSigning }),
    [isSigning, startSigning, stopSigning],
  );

  return <SendSignatureContext.Provider value={value}>{children}</SendSignatureContext.Provider>;
}

export function useSendSignature(): SendSignatureContextValue {
  const context = useContext(SendSignatureContext);
  if (!context) {
    throw new Error("useSendSignature must be used within a SendSignatureProvider");
  }
  return context;
}
