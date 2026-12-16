import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import type { AudioEngine } from "@game/engine/audio-engine/effects";
import { motion, play, useStill } from "../motion";
import { UiIcon, type IconName } from "./Scenery";
import { COLORS, useLayout } from "./theme";

const AudioContext = createContext<AudioEngine | undefined>(undefined);
export const AudioProvider = AudioContext.Provider;
export function useAudio(): AudioEngine {
  const audio = useContext(AudioContext);
  if (!audio) throw new Error("缺少 AudioProvider");
  return audio;
}

/** 白底對話框裡的文字與按鈕改用深色 */
const PaperContext = createContext(false);

interface TProps {
  children: ReactNode;
  /** 基本字級的倍數 */
  size?: number;
  bold?: boolean;
  color?: string;
  center?: boolean;
  /** 內容改變時由螢幕報讀器唸出 */
  live?: boolean;
  heading?: boolean;
  style?: StyleProp<TextStyle>;
}

export function T({ children, size = 1, bold, color, center, live, heading, style }: TProps) {
  const { rem } = useLayout();
  const paper = useContext(PaperContext);
  return (
    <Text
      maxFontSizeMultiplier={1.2}
      accessibilityLiveRegion={live ? "polite" : "none"}
      accessibilityRole={heading ? "header" : undefined}
      style={[
        {
          fontSize: size * rem,
          lineHeight: size * rem * 1.35,
          color: color ?? (paper ? COLORS.ink : COLORS.text),
          fontWeight: bold || heading ? "700" : "400",
          textAlign: center ? "center" : undefined,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

interface ButtonProps {
  children: ReactNode;
  onPress(): void;
  onLongPress?(): void;
  kind?: "plain" | "primary" | "quiet" | "pink";
  selected?: boolean;
  disabled?: boolean;
  label?: string;
  size?: number;
  /** 顯示在文字左邊的立體圖示 */
  icon?: IconName;
  /** 有自己音效的按鈕不再播一般按鈕聲 */
  silent?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  children,
  onPress,
  onLongPress,
  kind = "plain",
  selected,
  disabled,
  label,
  size = 1,
  icon,
  silent,
  style,
}: ButtonProps) {
  const audio = useAudio();
  const paper = useContext(PaperContext);
  const { rem } = useLayout();
  const look = lookOf(kind, selected, paper);
  const content =
    typeof children === "string" ? (
      <T bold center size={size} color={look.color}>
        {children}
      </T>
    ) : (
      children
    );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      accessibilityActions={onLongPress ? [{ name: "longpress" }] : undefined}
      onAccessibilityAction={onLongPress}
      disabled={disabled}
      delayLongPress={800}
      onLongPress={onLongPress}
      onPress={() => {
        if (!silent) audio.play("button");
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { minHeight: rem * 3, paddingHorizontal: rem, borderRadius: rem },
        { backgroundColor: look.background, borderColor: look.border },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? (
        <View style={styles.withIcon}>
          <UiIcon name={icon} size={rem * size * 1.7} />
          {content}
        </View>
      ) : (
        content
      )}
    </Pressable>
  );
}

function lookOf(kind: NonNullable<ButtonProps["kind"]>, selected: boolean | undefined, paper: boolean) {
  if (selected) {
    return paper
      ? { background: COLORS.night, border: COLORS.night, color: COLORS.text }
      : { background: COLORS.text, border: COLORS.text, color: COLORS.ink };
  }
  if (kind === "primary") return { background: COLORS.star, border: COLORS.star, color: COLORS.ink };
  if (kind === "pink") return { background: COLORS.pink, border: COLORS.pink, color: COLORS.ink };
  if (paper) return { background: "#eceefb", border: "#c3c8ee", color: COLORS.ink };
  return {
    background: kind === "quiet" ? "transparent" : COLORS.panel,
    border: COLORS.line,
    color: COLORS.text,
  };
}

interface DialogProps {
  title: string;
  onCancel(): void;
  children: ReactNode;
}

export function Dialog({ title, onCancel, children }: DialogProps) {
  const { tablet, insets } = useLayout();
  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent navigationBarTranslucent supportedOrientations={["portrait", "landscape"]}>
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.backdrop, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}
      >
        <View style={[styles.dialog, { width: tablet ? 460 : 360 }]} accessibilityViewIsModal>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.dialogBody}>
            <PaperContext.Provider value>
              <T heading size={1.25}>
                {title}
              </T>
              {children}
            </PaperContext.Provider>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** 對話框底部並排的按鈕 */
export function DialogActions({ children }: { children: ReactNode }) {
  return <View style={styles.actions}>{children}</View>;
}

const between = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const newQuestion = () => ({ left: between(6, 9), right: between(3, 9) });

interface GateProps {
  title: string;
  confirmLabel: string;
  onPass(): void;
  onCancel(): void;
  children?: ReactNode;
}

/** 以乘法題分辨家長與 3–6 歲孩子，不需要記任何密碼 */
export function ParentGate({ title, confirmLabel, onPass, onCancel, children }: GateProps) {
  const [question, setQuestion] = useState(newQuestion);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);

  function submit() {
    if (Number(answer) === question.left * question.right) return onPass();
    setWrong(true);
    setAnswer("");
    setQuestion(newQuestion());
  }

  return (
    <Dialog title={title} onCancel={onCancel}>
      {children}
      <View style={styles.question}>
        <T bold size={1.6}>
          {`${question.left} × ${question.right} =`}
        </T>
        <Field
          autoFocus
          keyboardType="number-pad"
          maxLength={3}
          accessibilityLabel={`${question.left} 乘以 ${question.right} 等於多少`}
          value={answer}
          onChangeText={setAnswer}
          onSubmitEditing={submit}
          style={styles.answer}
        />
      </View>
      <T live>{wrong ? "答案不對，換一題試試。" : "請家長回答後繼續。"}</T>
      <DialogActions>
        <Button onPress={onCancel} style={styles.grow}>
          取消
        </Button>
        <Button kind="primary" disabled={answer === ""} onPress={submit} style={styles.grow}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function Field({ style, autoFocus, ...props }: TextInputProps) {
  const { rem } = useLayout();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  // 對話框淡入時直接自動聚焦常常無效，等它出現再叫出鍵盤
  useEffect(() => {
    if (!autoFocus) return;
    const timer = setTimeout(() => input.current?.focus(), 350);
    return () => clearTimeout(timer);
  }, [autoFocus]);
  return (
    <TextInput
      ref={input}
      maxFontSizeMultiplier={1.2}
      autoComplete="off"
      placeholderTextColor="#7d83b8"
      {...props}
      style={[styles.field, { fontSize: rem * 1.05, minHeight: rem * 3 }, style]}
    />
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: Math.min(value, max) }}
    >
      <View style={[styles.fill, { width: `${Math.min(100, (value / max) * 100)}%` }]} />
    </View>
  );
}

interface PageProps {
  title: string;
  onExit(): void;
  /** 不捲動時，內容會填滿剩下的高度 */
  fixed?: boolean;
  maxWidth?: number;
  children: ReactNode;
}

/** 首頁以外的頁面；手機的返回鍵回到遊戲 */
export function Page({ title, onExit, fixed, maxWidth, children }: PageProps) {
  const { insets, rem } = useLayout();
  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onExit();
      return true;
    });
    return () => back.remove();
  }, [onExit]);

  const padding = {
    paddingTop: insets.top + 12,
    paddingBottom: insets.bottom + 16,
    paddingLeft: insets.left + 16,
    paddingRight: insets.right + 16,
  };
  const header = (
    <View style={styles.pageHeader}>
      <T heading size={1.4} style={styles.grow}>
        {title}
      </T>
      <Button icon="back" onPress={onExit}>
        回到遊戲
      </Button>
    </View>
  );
  if (fixed) {
    return (
      <View style={[styles.page, padding, { gap: 10 }]}>
        {header}
        {children}
      </View>
    );
  }
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={padding}>
        <View style={[styles.column, { gap: rem * 1.6, maxWidth }]}>
          {header}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

interface TabsProps<Id extends string> {
  tabs: readonly (readonly [Id, string])[];
  value: Id;
  onChange(id: Id): void;
}

/** 一排平分寬度的分頁按鈕；每頁的內容都放得進一個畫面，不用一直往下滑 */
export function Tabs<Id extends string>({ tabs, value, onChange }: TabsProps<Id>) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {tabs.map(([id, name]) => (
        <Button
          key={id}
          selected={id === value}
          onPress={() => onChange(id)}
          size={0.95}
          style={styles.tab}
        >
          {name}
        </Button>
      ))}
    </View>
  );
}

/** 平常剛好放得下；字體放大或橫放手機時才需要捲動 */
export function TabBody({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.grow}>
      <ScrollView keyboardShouldPersistTaps="handled" alwaysBounceVertical={false} contentContainerStyle={styles.tabBody}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const PULSE = motion({ 50: { scale: 1.04 } }, { ms: 1600, times: "infinite" });

/** 吸引孩子注意的按鈕，慢慢放大縮小 */
export function Pulse({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const still = useStill();
  return <Animated.View style={[style, still ? undefined : play(PULSE)]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  button: { minWidth: 48, paddingVertical: 8, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  withIcon: { flexDirection: "row", alignItems: "center", gap: 6 },
  pressed: { transform: [{ scale: 0.96 }] },
  disabled: { opacity: 0.5 },
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, backgroundColor: "rgba(15,17,45,0.7)" },
  dialog: { maxWidth: "100%", maxHeight: "100%", borderRadius: 24, backgroundColor: "#fff", overflow: "hidden" },
  dialogBody: { padding: 22, gap: 12 },
  actions: { flexDirection: "row", gap: 10, marginTop: 4 },
  question: { flexDirection: "row", alignItems: "center", gap: 12 },
  answer: { flex: 1, minWidth: 0, fontSize: 26, fontWeight: "700", paddingVertical: 4 },
  field: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 2, borderColor: "#8b91cf", borderRadius: 12, backgroundColor: "#fff", color: COLORS.ink },
  track: { width: "100%", height: 18, borderRadius: 9, overflow: "hidden", backgroundColor: COLORS.nightDeep },
  fill: { height: "100%", borderRadius: 9, backgroundColor: COLORS.star },
  page: { flex: 1, backgroundColor: COLORS.night },
  pageHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  tabs: { flexDirection: "row", gap: 5 },
  tab: { flex: 1, minWidth: 0, paddingHorizontal: 0 },
  tabBody: { width: "100%", maxWidth: 820, alignSelf: "center", gap: 18, paddingTop: 6, paddingBottom: 8 },
  column: { width: "100%", alignSelf: "center" },
});
