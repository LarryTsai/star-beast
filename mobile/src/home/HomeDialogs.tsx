import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PET_NAME_MAX } from "@game/shared/constants/defaults";
import { Button, Dialog, DialogActions, Field, ParentGate, T, useAudio } from "../ui/ui";

interface SubtractProps {
  stars: number;
  onConfirm(amount: number): void;
  onCancel(): void;
}

export function SubtractDialog({ stars, onConfirm, onCancel }: SubtractProps) {
  const [count, setCount] = useState(1);
  const actual = Math.min(count, stars);
  return (
    <ParentGate
      title="請家長確認減少星星"
      confirmLabel={`減少 ${actual} 顆`}
      onCancel={onCancel}
      onPass={() => onConfirm(-count)}
    >
      <View style={styles.row}>
        {[1, 2].map((n) => (
          <Button key={n} selected={count === n} onPress={() => setCount(n)} style={styles.grow}>
            {`−${n}`}
          </Button>
        ))}
      </View>
      <T>{`現在 ${stars} 顆，減少後剩 ${stars - actual} 顆。`}</T>
    </ParentGate>
  );
}

interface FullProps {
  /** 現在的每日上限 */
  limit: number;
  onAdd(): void;
  onRaise(limit: number): void;
  onCancel(): void;
}

const RAISE_BY = 10;
export const MAX_DAILY_LIMIT = 50;

/** 孩子今天自己加的星星到上限了；家長可以加一顆，或直接提高上限讓孩子繼續 */
export function FullDialog({ limit, onAdd, onRaise, onCancel }: FullProps) {
  const next = Math.min(MAX_DAILY_LIMIT, limit + RAISE_BY);
  const [raise, setRaise] = useState(next > limit);
  return (
    <ParentGate
      title="今天的星星收滿了"
      confirmLabel={raise ? "提高上限" : "加 1 顆"}
      onCancel={onCancel}
      onPass={() => (raise ? onRaise(next) : onAdd())}
    >
      <T>{`孩子每天可以自己加 ${limit} 顆，今天已經用完了。`}</T>
      {next > limit && (
        <View style={styles.row}>
          <Button selected={raise} onPress={() => setRaise(true)} style={styles.grow}>
            {`每天改成 ${next} 顆`}
          </Button>
          <Button selected={!raise} onPress={() => setRaise(false)} style={styles.grow}>
            只加 1 顆
          </Button>
        </View>
      )}
    </ParentGate>
  );
}

interface NameProps {
  /** 目前的名字；還沒取名時為空字串 */
  current: string;
  /** 型態原本的名稱，例如小星獸 */
  speciesName: string;
  onSave(name: string): void;
  onCancel(): void;
}

/** 還不會打字的孩子可以直接點 */
const IDEAS = ["星星", "糖糖", "布丁", "閃閃", "泡芙", "跳跳"];

export function NameDialog({ current, speciesName, onSave, onCancel }: NameProps) {
  const audio = useAudio();
  const [name, setName] = useState(current);
  const trimmed = name.trim();

  function save(chosen: string) {
    onSave(chosen);
    if (chosen) audio.speak({ id: "pet-name", text: `我叫${chosen}！` }, true);
  }

  return (
    <Dialog title="幫我取名字！" onCancel={onCancel}>
      <T>{`名字（最多 ${PET_NAME_MAX} 個字）`}</T>
      <Field
        accessibilityLabel="名字"
        value={name}
        maxLength={PET_NAME_MAX}
        placeholder={speciesName}
        onChangeText={setName}
        onSubmitEditing={() => trimmed && save(trimmed)}
      />
      <View style={styles.ideas}>
        {IDEAS.map((idea) => (
          <Button
            key={idea}
            silent
            selected={trimmed === idea}
            style={styles.idea}
            onPress={() => {
              setName(idea);
              audio.speak({ id: "pet-name", text: idea }, true);
            }}
          >
            {idea}
          </Button>
        ))}
      </View>
      <DialogActions>
        <Button onPress={onCancel} style={styles.grow}>
          取消
        </Button>
        <Button kind="primary" silent disabled={!trimmed} onPress={() => save(trimmed)} style={styles.grow}>
          就叫這個
        </Button>
      </DialogActions>
      {current !== "" && <Button onPress={() => save("")}>{`改回「${speciesName}」`}</Button>}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  grow: { flex: 1 },
  ideas: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  idea: { flexBasis: "30%", flexGrow: 1 },
});
