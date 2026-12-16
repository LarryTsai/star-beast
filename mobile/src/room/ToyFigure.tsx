import { memo, type ReactNode } from "react";
import { Image, type ImageSourcePropType } from "react-native";
import { Circle, G, Path, Rect, Svg } from "react-native-svg";

const INK = "#3b3f74";

/** 美術畫好的立體玩具，正方形、底部貼齊地面；畫好一個才在這裡加一行，並刪掉下面的平面版 */
const PHOTOS: Record<string, ImageSourcePropType> = {
  ball: require("../../../public/toys/ball.webp"),
  balloon: require("../../../public/toys/balloon.webp"),
  blocks: require("../../../public/toys/blocks.webp"),
  teddy: require("../../../public/toys/teddy.webp"),
  car: require("../../../public/toys/car.webp"),
  robot: require("../../../public/toys/robot.webp"),
};

/** 還沒有立體版的玩具，100×100，底部貼齊地面 */
const DRAWINGS: Record<string, ReactNode> = {
  train: (
    <>
      <Rect x="4" y="34" width="38" height="50" rx="6" fill="#5fb7f0" />
      <Rect x="12" y="42" width="22" height="17" rx="4" fill="#fff6d8" />
      <Rect x="1" y="27" width="44" height="10" rx="5" fill="#ff6f61" />
      <Rect x="38" y="52" width="56" height="32" rx="14" fill="#6fcf7c" />
      <Path d="M70 54V36h14v18z" fill="#ff6f61" />
      <Circle cx="77" cy="24" r="8" fill="#fff" opacity="0.9" />
      <Circle cx="89" cy="13" r="6" fill="#fff" opacity="0.7" />
      {[20, 52, 80].map((x) => (
        <G key={x}>
          <Circle cx={x} cy="86" r="12" fill={INK} />
          <Circle cx={x} cy="86" r="5" fill="#ffcf5a" />
        </G>
      ))}
    </>
  ),
  piano: (
    <>
      <Path d="M8 30Q8 14 26 14h48q18 0 18 16v30H8z" fill="#ff9fbe" />
      <Path d="M14 78v20M86 78v20" stroke="#d96a92" strokeWidth="9" strokeLinecap="round" />
      <Rect x="3" y="54" width="94" height="28" rx="6" fill="#d96a92" />
      <Rect x="9" y="58" width="82" height="20" fill="#fff" />
      <Path d="M21 58v20M32 58v20M44 58v20M56 58v20M67 58v20M79 58v20" stroke="#c9cde6" strokeWidth="1.5" />
      <Path d="M21 58v11M32 58v11M56 58v11M67 58v11M79 58v11" stroke={INK} strokeWidth="6" />
      <Path d="M44 42V26l16-4v16" fill="none" stroke="#fff" strokeWidth="4" />
      <Circle cx="40" cy="42" r="5" fill="#fff" />
      <Circle cx="56" cy="38" r="5" fill="#fff" />
    </>
  ),
  tent: (
    <>
      <Path d="M50 12 2 98h96z" fill="#ffcf5a" />
      <Path d="M50 12 26 55l-10 43h22zM50 12l24 43 10 43H62z" fill="#ff8f5c" />
      <Path d="M50 40 34 98h32z" fill="#4a4f8f" />
      <Path d="M50 14V1l16 6-16 6" fill="#ff6f91" stroke="#ff6f91" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  rocket: (
    <>
      <Path d="M38 80q12 34 24 0z" fill="#ffb03a" />
      <Path d="M32 50 14 78l20-4zM68 50l18 28-20-4z" fill="#ff6f61" />
      <Path d="M50 0c18 16 24 44 16 80H34C26 44 32 16 50 0z" fill="#f4f6ff" />
      <Path d="M50 0c9 8 14 18 17 28H33C36 18 41 8 50 0z" fill="#ff6f61" />
      <Circle cx="50" cy="44" r="10" fill="#7fd0ff" stroke="#8fa3c8" strokeWidth="4" />
      <Path d="M50 62v18" stroke="#ff6f61" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  slide: (
    <>
      <Path d="M16 98V22M36 98V22" stroke="#5fb7f0" strokeWidth="6" strokeLinecap="round" />
      <Path d="M16 40h20M16 56h20M16 72h20M16 88h20" stroke="#8fd3ff" strokeWidth="5" />
      <Path d="M8 26 26 4l18 22z" fill="#ff8fb4" />
      <Path d="M36 36c20 2 24 50 60 52v10C50 98 52 52 36 50z" fill="#ffcf5a" stroke="#f0a82e" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
  castle: (
    <>
      <Path d="M20 98V46h60v52z" fill="#e4d4ff" />
      <Path d="M4 98V38h24v60zM72 98V38h24v60z" fill="#cdb5fb" />
      <Path d="M36 46V24h28v22z" fill="#d9c6ff" />
      <Path d="M0 40 16 12l16 28zM68 40l16-28 16 28zM32 26 50 0l18 26z" fill="#ff8fb4" />
      <Path d="M39 98V78a11 11 0 0 1 22 0v20z" fill="#8a64c9" />
      <G fill="#ffe27a">
        <Rect x="11" y="50" width="10" height="14" rx="5" />
        <Rect x="79" y="50" width="10" height="14" rx="5" />
        <Rect x="45" y="30" width="10" height="12" rx="5" />
      </G>
    </>
  ),
};

/** 正方形；只給寬度時高度相同 */
export const ToyFigure = memo(function ToyFigure({ toyId, size }: { toyId: string; size: number }) {
  const photo = PHOTOS[toyId];
  if (photo) {
    return <Image source={photo} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {DRAWINGS[toyId]}
    </Svg>
  );
});
