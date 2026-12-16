import { useState } from "react";
import { Dialog } from "../../components/Dialog";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { PET_NAME_MAX } from "../../shared/constants/defaults";

interface Props {
  /** 目前的名字；還沒取名時為空字串 */
  current: string;
  /** 型態原本的名稱，例如小星獸 */
  speciesName: string;
  audio: AudioEngine;
  onSave(name: string): void;
  onCancel(): void;
}

/** 還不會打字的孩子可以直接點 */
const IDEAS = ["星星", "糖糖", "布丁", "閃閃", "泡芙", "跳跳"];

export function NameDialog({ current, speciesName, audio, onSave, onCancel }: Props) {
  const [name, setName] = useState(current);
  const trimmed = name.trim();

  function save(chosen: string) {
    onSave(chosen);
    if (chosen) audio.speak({ id: "pet-name", text: `我叫${chosen}！` }, true);
  }

  return (
    <Dialog title="幫我取名字！" onCancel={onCancel}>
      <form
        className="name-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (trimmed) save(trimmed);
        }}
      >
        <label className="field">
          名字（最多 {PET_NAME_MAX} 個字）
          <input
            value={name}
            maxLength={PET_NAME_MAX}
            autoComplete="off"
            placeholder={speciesName}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="name-ideas" role="group" aria-label="點一個喜歡的名字">
          {IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              className="button"
              aria-pressed={trimmed === idea}
              onClick={() => {
                setName(idea);
                audio.speak({ id: "pet-name", text: idea }, true);
              }}
            >
              {idea}
            </button>
          ))}
        </div>
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            取消
          </button>
          <button className="button primary" disabled={!trimmed}>
            就叫這個
          </button>
        </div>
        {current && (
          <button type="button" className="button" onClick={() => save("")}>
            改回「{speciesName}」
          </button>
        )}
      </form>
    </Dialog>
  );
}
