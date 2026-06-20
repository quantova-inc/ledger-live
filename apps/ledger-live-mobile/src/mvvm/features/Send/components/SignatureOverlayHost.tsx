import React from "react";
import { StyleSheet, View } from "react-native";
import { SignatureScreen } from "../screens/Signature";
import { useSendSignature } from "../context/SendSignatureContext";

/**
 * Hosts the signature step (the Device Intent Executor and the bottom sheet it owns) directly
 * inside the send flow container instead of a dedicated navigation modal.
 *
 * The DIE renders itself through a Gorhom bottom sheet that portals to the app root. Presenting
 * it from a React Navigation `transparentModal` screen stacked a native modal layer over that
 * portal and intercepted every touch on iOS, freezing the sheet. Rendering it as a co-located
 * overlay keeps everything in a single native layer so the sheet stays interactive, while leaving
 * the generic flow wizard responsible only for navigation screens.
 */
export function SignatureOverlayHost() {
  const { isSigning } = useSendSignature();

  if (!isSigning) {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <SignatureScreen />
    </View>
  );
}
