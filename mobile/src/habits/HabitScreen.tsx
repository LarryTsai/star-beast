import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { DayPart } from "@game/features/habits/dayParts";
import { chosenHabits, habitReason, habitsDoneOn, habitsInOrder, type Habit } from "@game/features/habits/habits";
import type { Game } from "@game/features/star-system/useGame";
import { COLORS } from "../ui/theme";
import { Page, ParentGate, T, useAudio } from "../ui/ui";
import { HabitFigure } from "./HabitFigure";

interface Props {
  game: Game;
  dayPart: DayPart;
  onExit(): void;
  /** 家長確認後回到首頁，讓孩子看小星獸慶祝 */
  onDone(): void;
}

const TITLE: Record<DayPart, string> = {
  morning: "早上要做的事",
  day: "今天的好習慣",
  evening: "今天的好習慣",
  bedtime: "睡覺前要做的事",
  night: "睡覺前要做的事",
};

/** 孩子做到一件事，點卡片給家長確認，每張卡一天拿一顆星星 */
export function HabitScreen({ game, dayPart, onExit, onDone }: Props) {
  const audio = useAudio();
  const { settings, transactions } = game.snapshot;
  const habits = habitsInOrder(chosenHabits(settings.habits), dayPart);
  const done = habitsDoneOn(transactions, new Date());
  const [asking, setAsking] = useState<Habit>();
  const left = habits.filter((habit) => !done.has(habit.id)).length;

  return (
    <Page title={TITLE[dayPart]} onExit={onExit} maxWidth={720}>
      <T center size={1.15}>
        {habits.length === 0
          ? "家長還沒有選好習慣卡，請到家長模式的「星星」分頁選選看。"
          : left === 0
            ? "今天全部都做到了！你好棒！"
            : "做到了就點一下，請爸爸媽媽確認，就能拿到一顆星星！"}
      </T>
      <View style={styles.grid}>
        {habits.map((habit) => {
          const finished = done.has(habit.id);
          return (
            <Pressable
              key={habit.id}
              accessibilityRole="button"
              accessibilityLabel={finished ? `${habit.name}，今天做到了` : habit.name}
              accessibilityState={{ disabled: finished }}
              disabled={finished || game.busy}
              onPress={() => {
                audio.speak({ id: `habit-${habit.id}`, text: habit.name }, true);
                setAsking(habit);
              }}
              style={({ pressed }) => [styles.card, finished && styles.finished, pressed && styles.pressed]}
            >
              <HabitFigure habit={habit} size={94} />
              <T bold center size={1.1} color={COLORS.ink}>
                {habit.name}
              </T>
              {finished && (
                <View style={styles.check}>
                  <T bold size={1.2}>
                    ✓
                  </T>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      {asking && (
        <ParentGate
          title={`孩子做到「${asking.name}」了嗎？`}
          confirmLabel="做到了，加 1 顆"
          onCancel={() => setAsking(undefined)}
          onPass={() => {
            setAsking(undefined);
            onDone();
            void game.changeStars({ amount: 1, actor: "PARENT", reason: habitReason(asking) });
          }}
        />
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" },
  card: {
    width: 150,
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 10,
    borderRadius: 24,
    backgroundColor: "#fff8e8",
    borderWidth: 3,
    borderColor: "#ffd34d",
  },
  finished: { opacity: 0.55, borderColor: "#7fd68a" },
  pressed: { transform: [{ scale: 0.95 }] },
  check: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3fae5a",
  },
});
