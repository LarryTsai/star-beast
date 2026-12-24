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
  dog: require("../../../public/words/dog.webp"),
  cat: require("../../../public/words/cat.webp"),
  pig: require("../../../public/words/pig.webp"),
  cow: require("../../../public/words/cow.webp"),
  horse: require("../../../public/words/horse.webp"),
  sheep: require("../../../public/words/sheep.webp"),
  goat: require("../../../public/words/goat.webp"),
  chicken: require("../../../public/words/chicken.webp"),
  mouse: require("../../../public/words/mouse.webp"),
  lion: require("../../../public/words/lion.webp"),
  tiger: require("../../../public/words/tiger.webp"),
  elephant: require("../../../public/words/elephant.webp"),
  giraffe: require("../../../public/words/giraffe.webp"),
  zebra: require("../../../public/words/zebra.webp"),
  panda: require("../../../public/words/panda.webp"),
  koala: require("../../../public/words/koala.webp"),
  kangaroo: require("../../../public/words/kangaroo.webp"),
  crocodile: require("../../../public/words/crocodile.webp"),
  snake: require("../../../public/words/snake.webp"),
  dinosaur: require("../../../public/pets/dino.webp"),
  camel: require("../../../public/words/camel.webp"),
  hippo: require("../../../public/words/hippo.webp"),
  peacock: require("../../../public/words/peacock.webp"),
  parrot: require("../../../public/words/parrot.webp"),
  swan: require("../../../public/words/swan.webp"),
  unicorn: require("../../../public/words/unicorn.webp"),
  banana: require("../../../public/words/banana.webp"),
  grapes: require("../../../public/words/grapes.webp"),
  watermelon: require("../../../public/words/watermelon.webp"),
  peach: require("../../../public/words/peach.webp"),
  pear: require("../../../public/words/pear.webp"),
  pineapple: require("../../../public/words/pineapple.webp"),
  cherry: require("../../../public/words/cherry.webp"),
  lemon: require("../../../public/words/lemon.webp"),
  tomato: require("../../../public/words/tomato.webp"),
  corn: require("../../../public/words/corn.webp"),
  broccoli: require("../../../public/words/broccoli.webp"),
  potato: require("../../../public/words/potato.webp"),
  cucumber: require("../../../public/words/cucumber.webp"),
  eggplant: require("../../../public/words/eggplant.webp"),
  bread: require("../../../public/words/bread.webp"),
  cheese: require("../../../public/words/cheese.webp"),
  pizza: require("../../../public/words/pizza.webp"),
  hamburger: require("../../../public/words/hamburger.webp"),
  noodles: require("../../../public/words/noodles.webp"),
  rice: require("../../../public/words/rice.webp"),
  sushi: require("../../../public/words/sushi.webp"),
  milk: require("../../../public/words/milk.webp"),
  juice: require("../../../public/words/juice.webp"),
  donut: require("../../../public/words/donut.webp"),
  chocolate: require("../../../public/words/chocolate.webp"),
  popcorn: require("../../../public/words/popcorn.webp"),
  sandwich: require("../../../public/words/sandwich.webp"),
  car: require("../../../public/words/car.webp"),
  bus: require("../../../public/words/bus.webp"),
  taxi: require("../../../public/words/taxi.webp"),
  train: require("../../../public/toys/train.webp"),
  airplane: require("../../../public/words/airplane.webp"),
  helicopter: require("../../../public/words/helicopter.webp"),
  bicycle: require("../../../public/words/bicycle.webp"),
  motorcycle: require("../../../public/words/motorcycle.webp"),
  truck: require("../../../public/words/truck.webp"),
  "fire-truck": require("../../../public/words/fire-truck.webp"),
  ambulance: require("../../../public/words/ambulance.webp"),
  "police-car": require("../../../public/words/police-car.webp"),
  tractor: require("../../../public/words/tractor.webp"),
  ship: require("../../../public/words/ship.webp"),
  scooter: require("../../../public/words/scooter.webp"),
  "racing-car": require("../../../public/words/racing-car.webp"),
  skateboard: require("../../../public/words/skateboard.webp"),
  canoe: require("../../../public/words/canoe.webp"),
  sled: require("../../../public/words/sled.webp"),
  "cable-car": require("../../../public/words/cable-car.webp"),
  shirt: require("../../../public/words/shirt.webp"),
  pants: require("../../../public/words/pants.webp"),
  dress: require("../../../public/words/dress.webp"),
  shoes: require("../../../public/words/shoes.webp"),
  hat: require("../../../public/words/hat.webp"),
  coat: require("../../../public/words/coat.webp"),
  gloves: require("../../../public/words/gloves.webp"),
  scarf: require("../../../public/words/scarf.webp"),
  glasses: require("../../../public/words/glasses.webp"),
  umbrella: require("../../../public/words/umbrella.webp"),
  backpack: require("../../../public/words/backpack.webp"),
  crown: require("../../../public/words/crown.webp"),
  ring: require("../../../public/words/ring.webp"),
  boots: require("../../../public/words/boots.webp"),
  cap: require("../../../public/words/cap.webp"),
  bow: require("../../../public/words/bow.webp"),
  watch: require("../../../public/words/watch.webp"),
  purse: require("../../../public/words/purse.webp"),
  sunglasses: require("../../../public/words/sunglasses.webp"),
  tie: require("../../../public/words/tie.webp"),
  sandals: require("../../../public/words/sandals.webp"),
  eye: require("../../../public/words/eye.webp"),
  ear: require("../../../public/words/ear.webp"),
  nose: require("../../../public/words/nose.webp"),
  mouth: require("../../../public/words/mouth.webp"),
  hand: require("../../../public/words/hand.webp"),
  foot: require("../../../public/words/foot.webp"),
  leg: require("../../../public/words/leg.webp"),
  arm: require("../../../public/words/arm.webp"),
  tooth: require("../../../public/words/tooth.webp"),
  tongue: require("../../../public/words/tongue.webp"),
  finger: require("../../../public/words/finger.webp"),
  thumb: require("../../../public/words/thumb.webp"),
  fist: require("../../../public/words/fist.webp"),
  footprints: require("../../../public/words/footprints.webp"),
  bone: require("../../../public/words/bone.webp"),
  brain: require("../../../public/words/brain.webp"),
  hands: require("../../../public/words/hands.webp"),
  eyes: require("../../../public/words/eyes.webp"),
  beard: require("../../../public/words/beard.webp"),
  nails: require("../../../public/words/nails.webp"),
  glad: require("../../../public/words/glad.webp"),
  sad: require("../../../public/words/sad.webp"),
  angry: require("../../../public/words/angry.webp"),
  sleepy: require("../../../public/words/sleepy.webp"),
  surprised: require("../../../public/words/surprised.webp"),
  sick: require("../../../public/words/sick.webp"),
  silly: require("../../../public/words/silly.webp"),
  "in-love": require("../../../public/words/in-love.webp"),
  cool: require("../../../public/words/cool.webp"),
  scared: require("../../../public/words/scared.webp"),
  shy: require("../../../public/words/shy.webp"),
  excited: require("../../../public/words/excited.webp"),
  worried: require("../../../public/words/worried.webp"),
  thinking: require("../../../public/words/thinking.webp"),
  quiet: require("../../../public/words/quiet.webp"),
  laughing: require("../../../public/words/laughing.webp"),
  cold: require("../../../public/words/cold.webp"),
  hot: require("../../../public/words/hot.webp"),
  hungry: require("../../../public/words/hungry.webp"),
  calm: require("../../../public/words/calm.webp"),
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
