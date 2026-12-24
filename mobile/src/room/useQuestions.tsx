import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { pickLine, type Line, type LinePart } from "@game/engine/dialogue-engine/lines";
import type { Question } from "@game/features/vocabulary/findGame";
import type { Thing } from "@game/features/vocabulary/vocabulary";
import { COLORS } from "../ui/theme";
import { useAudio } from "../ui/ui";
import { WordPicture } from "./WordPicture";

/** 等「再找找看」說完，再問一次 */
const ASK_AGAIN_MS = 2200;
/** 等單字和短句說完，再出下一題 */
const NEXT_MS = 4000;

interface Options {
  /** 還沒準備好就先不出題 */
  active?: boolean;
  /** 選錯過的題目，最後再問一次 */
  review?: boolean;
  onRight(): void;
}

/** 一題一題用英文問，從三張圖裡選；選錯只鼓勵，再找一次 */
export function useQuestions(first: () => Question[], { active = true, review = false, onRight }: Options) {
  const audio = useAudio();
  const [questions, setQuestions] = useState(first);
  const [total, setTotal] = useState(questions.length);
  const [index, setIndex] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const [line, setLine] = useState<Line>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** 分段說的台詞說到第幾段 */
  const [part, setPart] = useState(0);
  const partTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const question = active ? questions[index] : undefined;

  function say(next: Line) {
    clearTimeout(partTimer.current);
    setLine(next);
    if (next.parts) sayPart(next.parts, 0);
    else audio.speak(next, true);
  }

  function sayPart(parts: readonly LinePart[], at: number) {
    const now = parts[at]!;
    setPart(at);
    audio.speak(now, true);
    if (at + 1 < parts.length) partTimer.current = setTimeout(() => sayPart(parts, at + 1), now.ms);
  }

  useEffect(() => () => clearTimeout(partTimer.current), []);

  useEffect(() => {
    if (!question) return;
    say(question.target.question);
    // 換題或離開時，取消還沒說的話
    return () => {
      clearTimeout(timer.current);
      clearTimeout(partTimer.current);
      audio.hush();
    };
  }, [question, audio]);

  function choose(thing: Thing) {
    if (!question || found || wrong.includes(thing.picture)) return;
    const { target } = question;
    clearTimeout(timer.current);
    if (thing !== target) {
      audio.play("tap");
      setWrong((before) => [...before, thing.picture]);
      say(pickLine("findAgain", line?.id));
      timer.current = setTimeout(() => say(target.question), ASK_AGAIN_MS);
      return;
    }
    audio.play("addStar");
    setFound(true);
    // 每題最多複習一次，一定玩得完
    const again = review && wrong.length > 0 && index < total;
    if (!again) setCleared(cleared + 1);
    onRight();
    say(target.answer);
    timer.current = setTimeout(() => {
      if (again) setQuestions((all) => [...all, { ...question }]);
      setFound(false);
      setWrong([]);
      setIndex(index + 1);
    }, NEXT_MS);
  }

  return {
    question,
    index,
    /** 一開始的題數，不含複習 */
    total,
    /** 已經會的題數 */
    cleared,
    finished: index >= questions.length,
    found,
    line,
    /** 題目說到第幾段；正在說別的（例如再找找看）時是 undefined */
    asking: !question || found ? undefined : line === question.target.question ? part : wrong.length === 0 ? 0 : undefined,
    /** 答對後，答案說到第幾段 */
    answering: found ? part : undefined,
    say,
    askAgain() {
      if (!question) return;
      clearTimeout(timer.current);
      say(question.target.question);
    },
    restart(next: Question[]) {
      setQuestions(next);
      setTotal(next.length);
      setIndex(0);
      setCleared(0);
    },
    cards: (size: number) =>
      question && (
        <View style={styles.cards}>
          {question.choices.map((thing) => {
            const right = found && thing === question.target;
            const out = wrong.includes(thing.picture) || (found && !right);
            return (
              <Pressable
                key={`${index}-${thing.picture}`}
                accessibilityRole="button"
                accessibilityLabel={thing.name}
                accessibilityState={{ disabled: out || found, selected: right }}
                disabled={out || found}
                onPress={() => choose(thing)}
                style={({ pressed }) => [
                  styles.card,
                  { width: size, height: size },
                  right && styles.right,
                  out && styles.out,
                  pressed && styles.pressed,
                ]}
              >
                <WordPicture thing={thing} size={size * 0.76} />
              </Pressable>
            );
          })}
        </View>
      ),
  };
}

const styles = StyleSheet.create({
  cards: { flexDirection: "row", justifyContent: "center", gap: 12, marginTop: 14 },
  card: { alignItems: "center", justifyContent: "center", borderRadius: 24, borderWidth: 4, borderColor: "#fff", backgroundColor: "#fffdf4" },
  right: { borderColor: COLORS.star, transform: [{ scale: 1.06 }] },
  out: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.95 }] },
});
