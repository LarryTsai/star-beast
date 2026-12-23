import { useEffect, useId, useState } from "react";
import type { AudioEngine } from "../../engine/audio-engine/audio";
import { pickLine } from "../../engine/dialogue-engine/lines";
import { NUMBER_HIGHEST, NUMBER_LOWEST, NUMBER_SPAN } from "../../shared/constants/defaults";
import type { NumberRange } from "../../shared/types/game";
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

const NUMBER_PRESETS: readonly NumberRange[] = [
  { from: 1, to: 10 },
  { from: 1, to: 20 },
  { from: 10, to: 50 },
  { from: 1, to: 100 },
];

/** 「猜猜看」裡聽數字的範圍；和手機 App 的家長設定相同，會隨雲端同步 */
export function NumberRangeSettings({ game }: { game: Game }) {
  const { from, to } = game.snapshot.settings.numberRange;
  const update = (numberRange: NumberRange) => void game.updateSettings({ numberRange });
  const plain = (value: number) => String(value);
  return (
    <section aria-labelledby="number-range-title">
      <h2 id="number-range-title">猜猜看：聽數字</h2>
      <p>{`精靈用英文唸 ${from} 到 ${to} 之間的數字，孩子從三張數字卡選出來。`}</p>
      <div className="amounts">
        {NUMBER_PRESETS.map((preset) => (
          <button
            key={`${preset.from}-${preset.to}`}
            className="button"
            aria-pressed={preset.from === from && preset.to === to}
            disabled={game.busy}
            onClick={() => update(preset)}
          >
            {`${preset.from}–${preset.to}`}
          </button>
        ))}
      </div>
      <Stepper
        label="最小"
        note={`最大和最小至少差 ${NUMBER_SPAN}`}
        value={from}
        min={NUMBER_LOWEST}
        max={to - NUMBER_SPAN}
        step={1}
        disabled={game.busy}
        format={plain}
        onChange={(value) => update({ from: value, to })}
      />
      <Stepper
        label="最大"
        note={`最多到 ${NUMBER_HIGHEST}`}
        value={to}
        min={from + NUMBER_SPAN}
        max={NUMBER_HIGHEST}
        step={5}
        disabled={game.busy}
        format={plain}
        onChange={(value) => update({ from, to: value })}
      />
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
  /** 顯示的文字；預設是「幾顆」星星 */
  format?(value: number): string;
  onChange(value: number): void;
}

const stars = (value: number) => `${value} 顆`;

export function Stepper({ label, note, value, min, max, step, disabled, format = stars, onChange }: StepperProps) {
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
        <output>{format(value)}</output>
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
