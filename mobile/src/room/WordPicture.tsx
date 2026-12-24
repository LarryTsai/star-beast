import { Image, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { Path, Svg } from "react-native-svg";
import type { Thing } from "@game/features/vocabulary/vocabulary";

/**
 * 「找找看」的圖，正方形去背；美術畫好一張就在這裡加一行，會取代表情符號。
 * 清單和規格在 docs/word-pictures.md。
 */
const PICTURES: Record<string, ImageSourcePropType> = {
  star: require("../../../public/ui/star.webp"),
  balloon: require("../../../public/toys/balloon.webp"),
  robot: require("../../../public/toys/robot.webp"),
  acorn: require("../../../public/words/acorn.webp"),
  bamboo: require("../../../public/words/bamboo.webp"),
  bed: require("../../../public/words/bed.webp"),
  blanket: require("../../../public/words/blanket.webp"),
  cup: require("../../../public/words/cup.webp"),
  door: require("../../../public/words/door.webp"),
  "dragon-boat": require("../../../public/words/dragon-boat.webp"),
  gingerbread: require("../../../public/words/gingerbread.webp"),
  helmet: require("../../../public/words/helmet.webp"),
  jellyfish: require("../../../public/words/jellyfish.webp"),
  lamp: require("../../../public/words/lamp.webp"),
  "lion-dance": require("../../../public/words/lion-dance.webp"),
  mask: require("../../../public/words/mask.webp"),
  mirror: require("../../../public/words/mirror.webp"),
  "moon-rabbit": require("../../../public/words/moon-rabbit.webp"),
  nest: require("../../../public/words/nest.webp"),
  paddle: require("../../../public/words/paddle.webp"),
  pajamas: require("../../../public/words/pajamas.webp"),
  pillow: require("../../../public/words/pillow.webp"),
  pomelo: require("../../../public/words/pomelo.webp"),
  "rice-ball": require("../../../public/words/rice-ball.webp"),
  "rice-dumpling": require("../../../public/words/rice-dumpling.webp"),
  river: require("../../../public/words/river.webp"),
  rock: require("../../../public/words/rock.webp"),
  seahorse: require("../../../public/words/seahorse.webp"),
  slide: require("../../../public/words/slide.webp"),
  spaceship: require("../../../public/words/spaceship.webp"),
  starfish: require("../../../public/words/starfish.webp"),
  stocking: require("../../../public/words/stocking.webp"),
  swing: require("../../../public/words/swing.webp"),
  table: require("../../../public/words/table.webp"),
  toothbrush: require("../../../public/words/toothbrush.webp"),
  window: require("../../../public/words/window.webp"),
  worm: require("../../../public/words/worm.webp"),
  berry: require("../../../public/words/berry.webp"),
  boat: require("../../../public/words/boat.webp"),
  crab: require("../../../public/words/crab.webp"),
  dolphin: require("../../../public/words/dolphin.webp"),
  honey: require("../../../public/words/honey.webp"),
  island: require("../../../public/words/island.webp"),
  octopus: require("../../../public/words/octopus.webp"),
  shark: require("../../../public/words/shark.webp"),
  shell: require("../../../public/words/shell.webp"),
  turtle: require("../../../public/words/turtle.webp"),
  wave: require("../../../public/words/wave.webp"),
  whale: require("../../../public/words/whale.webp"),
  alien: require("../../../public/words/alien.webp"),
  astronaut: require("../../../public/words/astronaut.webp"),
  bear: require("../../../public/words/bear.webp"),
  comet: require("../../../public/words/comet.webp"),
  deer: require("../../../public/words/deer.webp"),
  earth: require("../../../public/words/earth.webp"),
  monkey: require("../../../public/words/monkey.webp"),
  moon: require("../../../public/words/moon.webp"),
  mushroom: require("../../../public/words/mushroom.webp"),
  planet: require("../../../public/words/planet.webp"),
  squirrel: require("../../../public/words/squirrel.webp"),
  telescope: require("../../../public/words/telescope.webp"),
  ant: require("../../../public/words/ant.webp"),
  book: require("../../../public/words/book.webp"),
  box: require("../../../public/words/box.webp"),
  chair: require("../../../public/words/chair.webp"),
  clock: require("../../../public/words/clock.webp"),
  cloud: require("../../../public/words/cloud.webp"),
  leaf: require("../../../public/words/leaf.webp"),
  rain: require("../../../public/words/rain.webp"),
  rainbow: require("../../../public/words/rainbow.webp"),
  snail: require("../../../public/words/snail.webp"),
  sock: require("../../../public/words/sock.webp"),
  sun: require("../../../public/words/sun.webp"),
  apple: require("../../../public/words/apple.webp"),
  bee: require("../../../public/words/bee.webp"),
  bird: require("../../../public/words/bird.webp"),
  butterfly: require("../../../public/words/butterfly.webp"),
  carrot: require("../../../public/words/carrot.webp"),
  cookie: require("../../../public/words/cookie.webp"),
  duck: require("../../../public/words/duck.webp"),
  fish: require("../../../public/words/fish.webp"),
  flower: require("../../../public/words/flower.webp"),
  fox: require("../../../public/pets/fox.webp"),
  frog: require("../../../public/words/frog.webp"),
  hedgehog: require("../../../public/pets/hedgehog.webp"),
  ladybug: require("../../../public/words/ladybug.webp"),
  owl: require("../../../public/pets/owl.webp"),
  penguin: require("../../../public/pets/penguin.webp"),
  present: require("../../../public/toys/gift-pink.webp"),
  rabbit: require("../../../public/pets/bunny.webp"),
  rocket: require("../../../public/toys/rocket.webp"),
  tent: require("../../../public/toys/tent.webp"),
  tree: require("../../../public/words/tree.webp"),
  santa: require("../../../public/words/santa.webp"),
  reindeer: require("../../../public/words/reindeer.webp"),
  "christmas-tree": require("../../../public/words/christmas-tree.webp"),
  bell: require("../../../public/words/bell.webp"),
  snowman: require("../../../public/words/snowman.webp"),
  "red-envelope": require("../../../public/words/red-envelope.webp"),
  firecracker: require("../../../public/words/firecracker.webp"),
  fireworks: require("../../../public/words/fireworks.webp"),
  dragon: require("../../../public/words/dragon.webp"),
  dumpling: require("../../../public/words/dumpling.webp"),
  orange: require("../../../public/words/orange.webp"),
  mountain: require("../../../public/words/mountain.webp"),
  lantern: require("../../../public/words/lantern.webp"),
  candle: require("../../../public/words/candle.webp"),
  cake: require("../../../public/words/cake.webp"),
  candy: require("../../../public/words/candy.webp"),
  "ice-cream": require("../../../public/words/ice-cream.webp"),
  drum: require("../../../public/words/drum.webp"),
  egg: require("../../../public/words/egg.webp"),
  "moon-cake": require("../../../public/words/moon-cake.webp"),
  tea: require("../../../public/words/tea.webp"),
  pumpkin: require("../../../public/words/pumpkin.webp"),
  ghost: require("../../../public/words/ghost.webp"),
  witch: require("../../../public/words/witch.webp"),
  bat: require("../../../public/words/bat.webp"),
  spider: require("../../../public/words/spider.webp"),
  monster: require("../../../public/words/monster.webp"),
};

/** 有圖、有表情符號或能直接畫出來，才能出題 */
export const canShow = ({ picture, emoji, color, shape, count, text }: Thing) =>
  picture in PICTURES || (emoji ?? color ?? shape ?? count ?? text) !== undefined;

/** 單獨一個東西：有圖用圖，沒有就用表情符號 */
export function Picture({ picture, emoji, size }: { picture: string; emoji?: string; size: number }) {
  const source = PICTURES[picture];
  if (source) return <Image source={source} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />;
  return (
    <Text allowFontScaling={false} style={{ width: size, fontSize: size * 0.78, lineHeight: size, textAlign: "center" }}>
      {emoji}
    </Text>
  );
}

export function WordPicture({ thing, size }: { thing: Thing; size: number }) {
  const picture = PICTURES[thing.picture];
  if (picture) {
    return <Image source={picture} fadeDuration={0} accessibilityIgnoresInvertColors style={{ width: size, height: size }} />;
  }
  if (thing.color) {
    return <View style={[styles.color, { width: size, height: size, borderRadius: size / 2, backgroundColor: thing.color }]} />;
  }
  if (thing.shape) {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={thing.shape} fill="#6f78e0" />
      </Svg>
    );
  }
  if (thing.count) {
    // 一到四個排兩欄，更多排三或四欄，十個以上一排五個，孩子可以五個五個數
    const columns = thing.count === 1 ? 1 : thing.count <= 4 ? 2 : thing.count <= 9 ? 3 : thing.count <= 10 ? 4 : 5;
    const { counted, emoji, text } = thing;
    // 加減法的選項上面是圖、下面是數字，圖要小一點
    const each = (text ? size * 0.68 : size) / Math.max(columns, 2);
    return (
      <View style={styles.counted}>
        <View style={[styles.many, { width: each * columns }]}>
          {Array.from({ length: thing.count }, (_, i) => (
            <Picture key={i} picture={counted ?? "star"} emoji={emoji} size={each} />
          ))}
        </View>
        {text && (
          <Text allowFontScaling={false} style={[styles.text, { fontSize: size * 0.36, lineHeight: size * 0.4 }]}>
            {text}
          </Text>
        )}
      </View>
    );
  }
  if (thing.text) {
    return (
      // 三位數的 100 要縮小才放得進卡片
      <Text allowFontScaling={false} style={[styles.text, { fontSize: size * (thing.text.length > 2 ? 0.56 : 0.82), lineHeight: size }]}>
        {thing.text}
      </Text>
    );
  }
  return (
    <Text allowFontScaling={false} style={{ fontSize: size * 0.78, lineHeight: size, textAlign: "center" }}>
      {thing.emoji}
    </Text>
  );
}

const styles = StyleSheet.create({
  color: { borderWidth: 2, borderColor: "rgba(35, 38, 79, 0.25)" },
  counted: { alignItems: "center" },
  many: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  text: { fontWeight: "800", color: "#3d46b8", textAlign: "center", includeFontPadding: false },
});
