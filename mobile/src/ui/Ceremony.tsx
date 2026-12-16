import type { ReactNode } from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Circle, Defs, RadialGradient, Rect, Stop, Svg } from "react-native-svg";
import { COLORS, useLayout } from "./theme";

/** 全螢幕的特別時刻：進化、打開禮物 */
export function Ceremony({ onBack, children }: { onBack(): void; children: ReactNode }) {
  return (
    <Modal animationType="fade" onRequestClose={onBack} statusBarTranslucent navigationBarTranslucent supportedOrientations={["portrait", "landscape"]}>
      <SafeAreaProvider style={styles.back}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="night" cx="50" cy="42" r="70" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#6a5fc4" />
              <Stop offset="1" stopColor={COLORS.nightDeep} />
            </RadialGradient>
          </Defs>
          <Rect width="100" height="100" fill="url(#night)" />
        </Svg>
        <Body>{children}</Body>
      </SafeAreaProvider>
    </Modal>
  );
}

function Body({ children }: { children: ReactNode }) {
  const { insets } = useLayout();
  return (
    <ScrollView
      contentContainerStyle={[styles.body, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}
    >
      {children}
    </ScrollView>
  );
}

/** 中間亮、邊緣透明的光 */
export function Glow({ size, color }: { size: number; color: string }) {
  return (
    <View pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="light" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
            <Stop offset="0.5" stopColor={color} stopOpacity="1" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#light)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, backgroundColor: COLORS.nightDeep },
  body: { flexGrow: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 16 },
});
