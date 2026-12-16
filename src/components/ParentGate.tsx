import { useState, type FormEvent, type ReactNode } from "react";
import { Dialog } from "./Dialog";

interface Props {
  title: string;
  confirmLabel: string;
  onPass(): void;
  onCancel(): void;
  children?: ReactNode;
}

const between = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const newQuestion = () => ({ left: between(6, 9), right: between(3, 9) });

/** 以乘法題分辨家長與 3–6 歲孩子，不需要記任何密碼 */
export function ParentGate({ title, confirmLabel, onPass, onCancel, children }: Props) {
  const [question, setQuestion] = useState(newQuestion);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (Number(answer) === question.left * question.right) {
      onPass();
      return;
    }
    setWrong(true);
    setAnswer("");
    setQuestion(newQuestion());
  }

  return (
    <Dialog title={title} onCancel={onCancel}>
      <form onSubmit={submit}>
        {children}
        <label className="question">
          <span>
            {question.left} × {question.right} =
          </span>
          <input
            autoFocus
            required
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={3}
            autoComplete="off"
            aria-label={`${question.left} 乘以 ${question.right} 等於多少`}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
        </label>
        <p className="gate-message" role="status">
          {wrong ? "答案不對，換一題試試。" : "請家長回答後繼續。"}
        </p>
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            取消
          </button>
          <button type="submit" className="button primary">
            {confirmLabel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
