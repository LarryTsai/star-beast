import type { MathStory } from "./mathGame";
import { shuffled, type Thing } from "./vocabulary";

export const QUESTIONS_PER_GAME = 8;
const CHOICES = 3;

/** 同一組的東西長得像，或其中一個也算另一個，不能出現在同一題 */
const ALIKE: readonly string[][] = [
  ["tree", "christmas-tree", "leaf", "bamboo"],
  ["bird", "nest"],
  ["sun", "star", "moon"],
  ["cloud", "rain", "rainbow"],
  ["earth", "planet", "moon"],
  ["rocket", "spaceship", "fireworks", "firecracker"],
  ["astronaut", "helmet"],
  ["alien", "monster", "ghost", "robot"],
  ["fish", "shark", "whale", "dolphin"],
  ["boat", "dragon-boat", "paddle"],
  ["wave", "island", "river"],
  ["mountain", "rock"],
  ["deer", "reindeer"],
  ["rabbit", "moon-rabbit"],
  ["sock", "stocking"],
  ["box", "present"],
  ["bed", "pillow", "blanket"],
  ["lamp", "lantern", "candle"],
  ["cup", "tea"],
  ["cake", "moon-cake"],
  ["orange", "pomelo", "pumpkin"],
  ["dumpling", "rice-ball", "rice-dumpling"],
  ["dragon", "lion-dance", "dragon-boat"],
  ["witch", "mask"],
  ["cat", "tiger", "lion", "fox"],
  ["dog", "bear", "fox"],
  ["bear", "panda", "koala", "teddy-bear", "monkey"],
  ["bird", "parrot", "duck", "swan", "chicken", "peacock", "penguin", "owl"],
  ["sheep", "goat"],
  ["horse", "unicorn", "zebra"],
  ["cow", "goat", "deer"],
  ["mouse", "rabbit", "squirrel"],
  ["crocodile", "dinosaur", "snake", "dragon", "lion-dance"],
  ["apple", "peach", "tomato", "cherry", "berry"],
  ["pear", "apple"],
  ["lemon", "orange", "pomelo", "banana"],
  ["rice", "rice-ball", "sushi", "noodles"],
  ["bread", "sandwich", "hamburger"],
  ["cookie", "donut", "moon-cake", "gingerbread"],
  ["milk", "juice", "cup", "tea"],
  ["chocolate", "candy", "cake"],
  ["car", "taxi", "police-car"],
  ["truck", "fire-truck", "ambulance", "bus", "tractor"],
  ["boat", "ship", "dragon-boat", "paddle"],
  ["bicycle", "motorcycle", "scooter"],
  ["airplane", "helicopter", "rocket", "spaceship"],
  ["foot", "leg"],
  ["hand", "arm", "finger"],
  ["mouth", "tongue", "tooth"],
  ["hat", "crown", "helmet"],
  ["shoes", "boots", "sock"],
  ["shirt", "coat", "dress", "pajamas"],
  ["gloves", "sock", "stocking"],
  ["pencil", "crayon"],
  ["television", "computer"],
  ["book", "newspaper"],
  ["bathtub", "shower"],
  ["ball", "basketball", "baseball"],
  ["guitar", "violin"],
  ["lamp", "flashlight", "candle"],
  ["mommy", "girl", "grandma", "princess"],
  ["mommy", "teacher", "doctor"],
  ["daddy", "boy", "grandpa"],
  ["daddy", "farmer", "chef"],
  ["baby", "boy", "girl"],
  ["glad", "silly", "in-love", "cool"],
  ["sad", "sick"],
  ["snowflake", "snowman"],
  ["flower", "rose", "tulip", "sunflower", "clover"],
  ["tree", "palm-tree", "cactus"],
  ["leaf", "clover"],
  ["volcano", "mountain", "fire"],
  ["color-red", "color-pink", "color-orange"],
  ["color-orange", "color-yellow", "color-brown"],
  ["color-blue", "color-purple"],
  ["color-black", "color-gray"],
  ["color-gray", "color-white"],
  ["circle", "oval", "hexagon"],
  ["square", "rectangle", "diamond"],
  ["count-5", "count-6", "count-7"],
  ["count-7", "count-8", "count-9", "count-10"],
  ["number-six", "number-nine"],
  ["number-one", "number-seven"],
  ["letter-m", "letter-n", "letter-w"],
  ["letter-c", "letter-g", "letter-o", "letter-q", "letter-d"],
  ["letter-i", "letter-j", "letter-l"],
  ["letter-b", "letter-p", "letter-r"],
  ["letter-u", "letter-v", "letter-y"],
  ["letter-e", "letter-f"],
  ["car", "racing-car", "police-car", "taxi"],
  ["canoe", "boat", "dragon-boat", "paddle"],
  ["scooter", "skateboard", "bicycle"],
  ["cable-car", "train", "bus"],
  ["hand", "hands", "thumb", "fist", "finger", "nails"],
  ["foot", "footprints"],
  ["eye", "eyes", "glasses", "sunglasses"],
  ["beard", "daddy", "grandpa"],
  ["hat", "cap", "crown", "helmet"],
  ["bow", "present"],
  ["watch", "clock"],
  ["purse", "backpack"],
  ["tie", "shirt", "coat"],
  ["sandals", "shoes", "boots"],
  ["ball", "basketball", "baseball", "tennis-ball", "bowling"],
  ["merry-go-round", "ferris-wheel", "horse", "unicorn"],
  ["saxophone", "trumpet"],
  ["paints", "crayon", "artist"],
  ["prince", "princess", "daddy", "boy"],
  ["fairy", "princess", "witch", "mermaid"],
  ["superhero", "police-officer", "firefighter", "astronaut"],
  ["pilot", "astronaut", "police-officer"],
  ["singer", "microphone", "teacher"],
  ["artist", "mommy", "teacher"],
  ["scientist", "doctor", "teacher"],
  ["builder", "firefighter", "farmer", "helmet"],
  ["scared", "surprised", "worried"],
  ["shy", "glad", "in-love", "calm"],
  ["excited", "glad", "in-love", "cool"],
  ["laughing", "glad", "silly", "sad"],
  ["cold", "sick", "scared"],
  ["hot", "angry", "sick"],
  ["hungry", "silly", "glad"],
  ["calm", "sleepy", "shy"],
  ["thinking", "worried"],
  ["thinking", "quiet"],
  ["glad", "surprised"],
  ["sad", "worried", "scared"],
  ["cool", "sunglasses"],
  ["cold", "scarf"],
  ["tongue", "dog"],
  ["arm", "fist"],
  ["leg", "shoes"],
  ["tree", "pine-tree", "palm-tree", "christmas-tree"],
  ["leaf", "maple-leaf", "clover", "sprout"],
  ["wind", "cloud"],
  ["fish", "tropical-fish", "pufferfish", "shark", "dolphin"],
  ["shrimp", "lobster", "crab"],
  ["squid", "octopus", "jellyfish"],
  ["beach", "island", "palm-tree", "umbrella"],
  ["star", "shooting-star", "sparkles", "comet"],
  ["sparkles", "fireworks", "snowflake"],
  ["sun", "moon", "full-moon", "half-moon"],
  ["earth", "planet", "moon", "full-moon", "half-moon"],
  ["moon-cake", "full-moon"],
  ["ufo", "spaceship", "alien", "space-monster"],
  ["alien", "monster", "ghost", "robot", "space-monster"],
  ["satellite", "telescope", "spaceship"],
  ["galaxy", "night-sky"],
  ["color-yellow", "color-gold", "color-orange", "color-beige"],
  ["color-gold", "color-brown", "color-beige"],
  ["color-gray", "color-silver", "color-white"],
  ["color-white", "color-beige", "color-silver"],
  ["color-blue", "color-light-blue", "color-dark-blue", "color-turquoise"],
  ["color-dark-blue", "color-purple", "color-black"],
  ["color-green", "color-light-green", "color-dark-green", "color-turquoise"],
  ["color-dark-green", "color-black"],
  ["color-light-green", "color-yellow"],
  ["color-purple", "color-light-purple", "color-pink"],
  ["circle", "oval", "hexagon", "octagon", "shape-ring", "semicircle"],
  ["pentagon", "hexagon", "octagon"],
  ["rectangle", "trapezoid", "parallelogram", "square"],
  ["diamond", "parallelogram"],
  ["triangle", "arrow", "trapezoid"],
  ["semicircle", "crescent"],
  ["teardrop", "heart", "oval"],
  ["shape-cloud", "circle"],
  ["shape-star", "cross"],
  ["count-10", "count-11", "count-12"],
  ["count-12", "count-13", "count-14"],
  ["count-14", "count-15", "count-16"],
  ["count-16", "count-17", "count-18"],
  ["count-18", "count-19", "count-20"],
  ["number-one", "number-seven", "number-eleven", "number-seventeen"],
  ["number-two", "number-twelve", "number-twenty"],
  ["number-three", "number-thirteen"],
  ["number-four", "number-fourteen"],
  ["number-five", "number-fifteen"],
  ["number-six", "number-nine", "number-sixteen", "number-nineteen"],
  ["number-eight", "number-eighteen"],
  ["number-ten", "number-twenty"],
];

const alike = (a: Thing, b: Thing) =>
  ALIKE.some((group) => group.includes(a.picture) && group.includes(b.picture));

export interface Question {
  target: Thing;
  /** 包含答案，順序已打散 */
  choices: Thing[];
  /** 加減法的算式，畫在問句和選項中間 */
  story?: MathStory;
}

/** 顏色、形狀、數字和字母只和同類比，才不會「紅色」和蘋果放在一起 */
const drawn = (thing: Thing) =>
  (thing.color ?? thing.shape ?? thing.count ?? thing.text) !== undefined ? thing.group : undefined;

/**
 * 出一輪題目：答案不重複，每題三個東西彼此都不會混淆。
 * played 是已經出過的題目，還有沒出過的就先出；全部出過後從頭再來。
 */
export function makeGame(things: readonly Thing[], played: Set<string> = new Set()): Question[] {
  const mixed = shuffled(things);
  const isNew = (thing: Thing) => !played.has(thing.picture);
  const targets = [...mixed.filter(isNew), ...mixed.filter((thing) => !isNew(thing))].slice(0, QUESTIONS_PER_GAME);
  if (!targets.every(isNew)) for (const { picture } of things) played.delete(picture);
  for (const { picture } of targets) played.add(picture);
  return targets.map((target) => {
    const choices = [target];
    for (const other of shuffled(things)) {
      if (choices.length === CHOICES) break;
      const fits = other !== target && drawn(other) === drawn(target);
      if (fits && !choices.some((chosen) => alike(chosen, other))) choices.push(other);
    }
    return { target, choices: shuffled(choices) };
  });
}
