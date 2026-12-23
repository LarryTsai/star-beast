import { thingsOf, type Thing, type WordGroup } from "./vocabulary";

export interface Topic {
  id: string;
  name: string;
  emoji: string;
  groups: readonly WordGroup[];
  /** 其他分類裡也算這一類的東西（圖檔名） */
  also?: readonly string[];
}

const SCENES = ["bedroom", "garden", "space", "forest", "sea"] as const;
const FESTIVALS = ["lunarNewYear", "lantern", "childrensDay", "dragonBoat", "moonFestival", "halloween", "christmas"] as const;

/** 「猜猜看」可以選的分類；新分類加在 words.json 後，在這裡加一行 */
export const TOPICS: readonly Topic[] = [
  {
    id: "animals", name: "動物", emoji: "🐶", groups: ["animals"],
    also: ["butterfly", "bee", "bird", "ladybug", "snail", "ant", "frog", "bear", "rabbit", "fox", "deer", "owl", "squirrel", "hedgehog", "monkey"],
  },
  { id: "food", name: "食物", emoji: "🍎", groups: ["food"], also: ["apple", "carrot", "berry", "mushroom", "honey", "orange", "dumpling", "cake", "candy", "ice-cream", "egg"] },
  { id: "vehicles", name: "交通工具", emoji: "🚗", groups: ["vehicles"], also: ["boat", "rocket"] },
  { id: "colors", name: "顏色", emoji: "🎨", groups: ["colors"] },
  { id: "shapes", name: "形狀", emoji: "🔷", groups: ["shapes"] },
  { id: "counting", name: "數一數", emoji: "🔢", groups: ["counting"] },
  { id: "digits", name: "數字", emoji: "7️⃣", groups: ["digits"] },
  { id: "letters", name: "字母", emoji: "🔤", groups: ["letters"] },
  { id: "body", name: "身體", emoji: "👃", groups: ["body"] },
  { id: "clothes", name: "穿戴", emoji: "👕", groups: ["clothes"], also: ["sock"] },
  { id: "things", name: "生活用品", emoji: "✂️", groups: ["things"], also: ["bed", "door", "clock", "book", "chair", "box"] },
  { id: "playthings", name: "玩具樂器", emoji: "🧸", groups: ["playthings"], also: ["balloon", "robot", "drum"] },
  { id: "people", name: "人物", emoji: "👩‍🏫", groups: ["people"] },
  { id: "feelings", name: "心情", emoji: "😄", groups: ["feelings"] },
  { id: "nature", name: "天氣自然", emoji: "🌈", groups: ["nature"], also: ["sun", "cloud", "rain", "rainbow", "moon", "flower", "tree", "leaf", "mountain"] },
  { id: "sea", name: "海洋", emoji: "🐳", groups: ["sea"] },
  { id: "space", name: "太空", emoji: "🚀", groups: ["space"], also: ["sun"] },
  { id: "festivals", name: "節日", emoji: "🎄", groups: FESTIVALS },
];

const GROUPS: readonly WordGroup[] = [...new Set([...SCENES, ...TOPICS.flatMap((topic) => topic.groups)])];
const EVERYTHING: readonly Thing[] = GROUPS.flatMap(thingsOf);

/** 省略分類就是全部混在一起 */
export function topicThings(topic?: Topic): Thing[] {
  if (!topic) return [...EVERYTHING];
  return EVERYTHING.filter(({ group, picture }) => topic.groups.includes(group) || topic.also?.includes(picture));
}
