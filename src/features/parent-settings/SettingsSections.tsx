import { useEffect, useId, useState } from "react";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { pickLine } from "../../engine/dialogue-engine/lines";
import { childStarsLeft, nextMilestone } from "../star-system/starRules";
import type { Game } from "../star-system/useGame";

const MAX_DAILY_LIMIT = 50;
const THRESHOLD = { min: 5, max: 200, step: 5 };

export function RuleSettings({ game }: { game: Game }) {
  const { snapshot } = game;
  const { settings } = snapshot;
  const limit = settings.childDailyStarLimit;
  const next = nextMilestone(snapshot);

  return (
    <section aria-labelledby="rules-title">
      <h2 id="rules-title">遊戲規則</h2>
      <Stepper
        label="孩子每日加星上限"
        note={`今天還能自己加 ${childStarsLeft(snapshot, new Date())} 顆`}
        value={limit}
        min={0}
        max={MAX_DAILY_LIMIT}
        step={1}
        disabled={game.busy}
        onChange={(value) => void game.updateSettings({ childDailyStarLimit: value })}
      />
      {next ? (
        <Stepper
          label="第一次進化需要"
          note={
            next.threshold - THRESHOLD.step <= snapshot.stars
              ? "再調低就會馬上達到進化門檻"
              : `目前 ${snapshot.stars} 顆`
          }
          value={next.threshold}
          {...THRESHOLD}
          disabled={game.busy}
          onChange={(value) =>
            void game.updateSettings({
              evolutionThresholds: { ...settings.evolutionThresholds, [next.stage]: value },
            })
          }
        />
      ) : (
        <p>第一次進化已達標，門檻不用再調整。更多進化會在之後的版本開放。</p>
      )}
    </section>
  );
}

export function ExperienceSettings({ game, audio }: { game: Game; audio: AudioEngine }) {
  const { settings } = game.snapshot;
  const update = (patch: Parameters<Game["updateSettings"]>[0]) => void game.updateSettings(patch);

  return (
    <section aria-labelledby="experience-title">
      <h2 id="experience-title">聲音與互動</h2>
      <Toggle
        label="音效"
        checked={settings.soundEnabled}
        onChange={(soundEnabled) => update({ soundEnabled })}
      />
      <Volume
        label="音效音量"
        value={settings.soundVolume}
        disabled={!settings.soundEnabled}
        onCommit={(soundVolume) => {
          audio.configure({ ...settings, soundVolume });
          audio.play("addStar");
          update({ soundVolume });
        }}
      />
      <Toggle
        label="語音"
        checked={settings.voiceEnabled}
        onChange={(voiceEnabled) => update({ voiceEnabled })}
      />
      <Volume
        label="語音音量"
        value={settings.voiceVolume}
        disabled={!settings.voiceEnabled}
        onCommit={(voiceVolume) => {
          audio.configure({ ...settings, voiceVolume });
          audio.speak(pickLine("greeting"), true);
          update({ voiceVolume });
        }}
      />
      <Toggle
        label="其他精靈會來串門子"
        checked={settings.socialEventsEnabled}
        onChange={(socialEventsEnabled) => update({ socialEventsEnabled })}
      />
      <Toggle
        label="減少動畫"
        checked={settings.reducedMotion}
        onChange={(reducedMotion) => update({ reducedMotion })}
      />
    </section>
  );
}

interface StepperProps {
  label: string;
  note: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  onChange(value: number): void;
}

export function Stepper({ label, note, value, min, max, step, disabled, onChange }: StepperProps) {
  return (
    <div className="setting" role="group" aria-label={label}>
      <span>
        {label}
        <small>{note}</small>
      </span>
      <div className="stepper">
        <button
          className="button"
          aria-label={`${label}：減少`}
          disabled={disabled || value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          −
        </button>
        <output>{value} 顆</output>
        <button
          className="button"
          aria-label={`${label}：增加`}
          disabled={disabled || value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          +
        </button>
      </div>
    </div>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange(checked: boolean): void;
}

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <label className="setting">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

interface VolumeProps {
  label: string;
  value: number;
  disabled: boolean;
  /** 放開滑桿時才儲存並試聽 */
  onCommit(value: number): void;
}

function Volume({ label, value, disabled, onCommit }: VolumeProps) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    if (draft !== value) onCommit(draft);
  };
  return (
    <div className="setting">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={0}
        max={1}
        step={0.1}
        value={draft}
        disabled={disabled}
        onChange={(event) => setDraft(Number(event.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
      />
    </div>
  );
}
