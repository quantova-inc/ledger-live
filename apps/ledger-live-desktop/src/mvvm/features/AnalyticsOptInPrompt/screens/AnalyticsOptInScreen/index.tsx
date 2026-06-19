import React from "react";
import Main from "LLD/features/AnalyticsOptInPrompt/screens/AnalyticsOptInScreen/Main";
import ManagePreferences from "LLD/features/AnalyticsOptInPrompt/screens/AnalyticsOptInScreen/ManagePreferences";
import { ManagePreferencesFooter } from "LLD/features/AnalyticsOptInPrompt/screens/AnalyticsOptInScreen/ManagePreferences/components";
import { MainFooter } from "LLD/features/AnalyticsOptInPrompt/screens/AnalyticsOptInScreen/Main/components";
import { EntryPoint } from "LLD/features/AnalyticsOptInPrompt/types/AnalyticsOptInPromptNavigator";
import useAnalyticsConsentScreen from "../../hooks/useAnalyticsConsentScreen";

interface AnalyticsConsentScreenProps {
  onSubmit?: () => void;
  entryPoint: EntryPoint;
  step: number;
  setStep: (value: number) => void;
}

const AnalyticsConsentScreen = ({
  onSubmit,
  entryPoint,
  step,
  setStep,
}: AnalyticsConsentScreenProps) => {
  const {
    onManagePreferencesClick,
    handleShareAnalyticsChange,
    handleShareCustomAnalyticsChange,
    handlePreferencesChange,
    shouldWeTrack,
    handleOpenPrivacyPolicy,
  } = useAnalyticsConsentScreen({
    onSubmit,
    entryPoint,
    setStep,
  });

  return step === 0 ? (
    <>
      <Main shouldWeTrack={shouldWeTrack} handleOpenPrivacyPolicy={handleOpenPrivacyPolicy} />
      <MainFooter
        setWantToManagePreferences={onManagePreferencesClick}
        onShareAnalyticsChange={handleShareAnalyticsChange}
      />
    </>
  ) : (
    <>
      <ManagePreferences
        onPreferencesChange={handlePreferencesChange}
        shouldWeTrack={shouldWeTrack}
        handleOpenPrivacyPolicy={handleOpenPrivacyPolicy}
      />
      <ManagePreferencesFooter onShareClick={handleShareCustomAnalyticsChange} />
    </>
  );
};

export default AnalyticsConsentScreen;
