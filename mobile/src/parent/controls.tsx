import { useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, Switch, View } from "react-native";
import { UiIcon, type IconName } from "../ui/Scenery";
import { COLORS } from "../ui/theme";
import { Button, Field, T } from "../ui/ui";

export function Section({ title, action, children }: { title: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={[styles.setting, !action && styles.titleOnly]}>
        <T heading size={1.15} style={styles.label}>
          {title}
        </T>
        {action}
      </View>
      {children}
    </View>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <View style={styles.row}>{children}</View>;

interface StepperProps {
  label: string;
  note?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  format?(value: number): string;
  onChange(value: number): void;
}

const stars = (value: number) => `${value} 顆`;

export function Stepper({ label, note, value, min, max, step, disabled, format = stars, onChange }: StepperProps) {
  return (
    <View style={styles.setting}>
      <View style={styles.label}>
        <T>{label}</T>
        {note && (
          <T size={0.9} color={COLORS.muted}>
            {note}
          </T>
        )}
      </View>
      <View style={styles.stepper}>
        <Button
          label={`${label}：減少`}
          disabled={disabled || value <= min}
          onPress={() => onChange(Math.max(min, value - step))}
        >
          −
        </Button>
        <T bold live center size={1.1} style={styles.value}>
          {format(value)}
        </T>
        <Button
          label={`${label}：增加`}
          disabled={disabled || value >= max}
          onPress={() => onChange(Math.min(max, value + step))}
        >
          +
        </Button>
      </View>
    </View>
  );
}

interface ToggleProps {
  label: string;
  icon?: IconName;
  checked: boolean;
  onChange(checked: boolean): void;
}

export function Toggle({ label, icon, checked, onChange }: ToggleProps) {
  return (
    <View style={styles.setting}>
      {icon && <UiIcon name={icon} size={32} />}
      <T style={styles.label}>{label}</T>
      <Switch
        accessibilityLabel={label}
        value={checked}
        onValueChange={onChange}
        trackColor={{ false: COLORS.nightDeep, true: COLORS.star }}
        thumbColor="#fff"
      />
    </View>
  );
}

/** 離開欄位時才存 */
export function NameField({ label, value, onCommit }: { label: string; value: string; onCommit(value: string): void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    const name = draft.trim();
    if (name && name !== value) onCommit(name);
    else setDraft(value);
  };
  // 直接離開頁面時不一定會觸發 blur，卸載前補存
  const latest = useRef(commit);
  latest.current = commit;
  useEffect(() => () => latest.current(), []);
  return <Field accessibilityLabel={label} value={draft} maxLength={20} onChangeText={setDraft} onBlur={commit} />;
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  setting: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, minHeight: 48 },
  titleOnly: { minHeight: 0 },
  label: { flexGrow: 1, flexShrink: 1, flexBasis: 130 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 8 },
  value: { minWidth: 66 },
});
