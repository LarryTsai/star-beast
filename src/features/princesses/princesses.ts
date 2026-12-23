import type { SeasonId } from "../season/seasons";
import type { Line } from "../../engine/dialogue-engine/lines";
import type { PrincessRecord } from "../../shared/types/game";

/** 造型依照原本的童話，不模仿動畫電影 */
export interface Princess {
  id: string;
  name: string;
  en: string;
  /** 累計星星達到後會來敲門 */
  stars: number;
}

export interface Dress {
  id: string;
  name: string;
  en: string;
  /** 跟著哪位公主一起來；沒有的要用任務得到的緞帶做，順序就是製作的順序 */
  from?: string;
  /** 節日洋裝：節日期間直接送，之後一直留在衣櫥，不用緞帶做 */
  season?: SeasonId;
}

/** 由早到晚，間隔越來越長；語音檔名是 princess-hello-編號，加了新公主要重跑 make-voice.py */
export const PRINCESSES: readonly Princess[] = [
  { id: "snow-white", name: "白雪公主", en: "Snow White", stars: 0 },
  { id: "cinderella", name: "灰姑娘", en: "Cinderella", stars: 25 },
  { id: "rapunzel", name: "萵苣姑娘", en: "Rapunzel", stars: 60 },
  { id: "sleeping-beauty", name: "睡美人", en: "Sleeping Beauty", stars: 100 },
  { id: "mermaid", name: "小美人魚", en: "the Little Mermaid", stars: 150 },
  { id: "thumbelina", name: "拇指姑娘", en: "Thumbelina", stars: 210 },
  { id: "kaguya", name: "輝夜姬", en: "Princess Kaguya", stars: 280 },
  { id: "star", name: "星星公主", en: "the Star Princess", stars: 360 },
];

/** 每件洋裝所有公主都能穿；語音檔名是 dress-編號 */
export const DRESSES: readonly Dress[] = [
  { id: "apple", name: "蘋果", en: "apple", from: "snow-white" },
  { id: "rose", name: "玫瑰", en: "rose", from: "snow-white" },
  { id: "rainbow", name: "彩虹", en: "rainbow", from: "snow-white" },
  { id: "strawberry", name: "草莓", en: "strawberry", from: "snow-white" },
  { id: "snowflake", name: "雪花", en: "snowflake", from: "cinderella" },
  { id: "gold", name: "金色", en: "golden", from: "cinderella" },
  { id: "lavender", name: "薰衣草", en: "purple", from: "rapunzel" },
  { id: "butterfly", name: "蝴蝶", en: "butterfly", from: "rapunzel" },
  { id: "cherry-blossom", name: "櫻花", en: "cherry blossom", from: "sleeping-beauty" },
  { id: "ballet", name: "芭蕾", en: "ballet", from: "sleeping-beauty" },
  { id: "ocean", name: "海洋", en: "ocean", from: "mermaid" },
  { id: "cupcake", name: "蛋糕", en: "cupcake", from: "mermaid" },
  { id: "sunflower", name: "向日葵", en: "sunflower", from: "thumbelina" },
  { id: "forest", name: "森林", en: "forest", from: "thumbelina" },
  { id: "night-sky", name: "星空", en: "starry", from: "kaguya" },
  { id: "plum", name: "梅花", en: "plum blossom", from: "kaguya" },
  { id: "candy", name: "糖果", en: "candy", from: "star" },
  { id: "star-beast", name: "星獸", en: "Star Beast", from: "star" },
  { id: "red-cape", name: "紅斗篷", en: "red cape" },
  { id: "ice-crystal", name: "冰晶", en: "ice crystal" },
  { id: "unicorn", name: "獨角獸", en: "unicorn" },
  { id: "peacock", name: "孔雀", en: "peacock" },
  { id: "swan-lake", name: "天鵝", en: "swan" },
  { id: "desert-jewel", name: "寶石", en: "jewel" },
  { id: "blueberry", name: "藍莓", en: "blueberry" },
  { id: "pajamas", name: "睡覺", en: "bedtime" },
  { id: "raincoat", name: "下雨天", en: "rainy day" },
  { id: "school", name: "上學", en: "school" },
  { id: "christmas", name: "聖誕", en: "Christmas", season: "christmas" },
  { id: "halloween", name: "萬聖節", en: "Halloween", season: "halloween" },
];

export const princessById = (id: string): Princess | undefined => PRINCESSES.find((p) => p.id === id);

/** 跟在小星獸身邊的公主：最後一次選的那位 */
export const companionOf = (records: readonly PrincessRecord[]): PrincessRecord | undefined =>
  records.reduce<PrincessRecord | undefined>(
    (latest, r) => (latest && latest.pickedAt >= r.pickedAt ? latest : r),
    undefined,
  );

/** 首頁和我的家同時能有幾位公主；太多會擋住小星獸 */
export const HOME_PRINCESSES = 2;
export const ROOM_PRINCESSES = 3;

/** 最近在衣櫥選過的幾位一起陪著小星獸，最新選的排第一 */
export const companionsOf = (records: readonly PrincessRecord[], count: number): PrincessRecord[] =>
  [...records].sort((a, b) => b.pickedAt.localeCompare(a.pickedAt)).slice(0, count);

export interface PrincessProgress {
  /** 正在敲門的公主；一天最多一位，明天才會期待誰要來 */
  knocking?: Princess;
  /** 下一位要來的公主；全部都來了就沒有 */
  next?: Princess;
  /** 還差幾顆；0 代表星星夠了，明天就會來 */
  remaining?: number;
}

export function princessProgress(
  collected: number,
  records: readonly PrincessRecord[],
  now: Date,
): PrincessProgress {
  const next = PRINCESSES.find((p) => !records.some((r) => r.princessId === p.id));
  if (!next) return {};
  const today = now.toDateString();
  const cameToday = records.some((r) => new Date(r.arrivedAt).toDateString() === today);
  if (next.stars <= collected && !cameToday) return { knocking: next, next };
  return { next, remaining: Math.max(0, next.stars - collected) };
}

export const helloLine = ({ id, name, en }: Princess): Line => ({
  id: `princess-hello-${id}`,
  text: `Hello! I'm ${en}!\n你好，我是${name}！`,
});
export const dressLine = ({ id, name, en }: Dress): Line => ({
  id: `dress-${id}`,
  text: `I love my ${en} dress!\n我好喜歡${name}洋裝！`,
});

/** 換洋裝時也可能說的話；語音檔名是 princess-dress-序號，新的加在最後面 */
export const DRESS_UP: readonly Line[] = [
  { id: "princess-dress-1", text: "Do I look pretty?\n我好看嗎？" },
  { id: "princess-dress-2", text: "Twirl, twirl! My dress can spin!\n轉圈圈！我的洋裝會轉起來！" },
  { id: "princess-dress-3", text: "Thank you for picking this dress!\n謝謝你幫我挑洋裝！" },
  { id: "princess-dress-4", text: "This dress is so soft and comfy!\n這件洋裝好柔軟好舒服！" },
  { id: "princess-dress-5", text: "You have such good taste!\n你好會挑喔！" },
];

/** 換上洋裝時說的話：一半說洋裝的名字，一半說別的 */
export function dressUpLine(dress: Dress, random = Math.random()): Line {
  if (random < 0.5) return dressLine(dress);
  return DRESS_UP[Math.min(Math.floor((random - 0.5) * 2 * DRESS_UP.length), DRESS_UP.length - 1)]!;
}

export type PrincessMove = "walk" | "dance" | "twirl" | "wave" | "curtsy" | "hug";

/** 摸公主時說的話；join 是小星獸一起做的動作 */
export const PRINCESS_CHAT: readonly { line: Line; move: PrincessMove; join?: "dance" | "hug" }[] = [
  { line: { id: "princess-chat-1", text: "Let's dance together!\n我們一起跳舞吧！" }, move: "dance", join: "dance" },
  { line: { id: "princess-chat-2", text: "You are so kind!\n你好善良！" }, move: "curtsy" },
  { line: { id: "princess-chat-3", text: "I love it here!\n我好喜歡這裡！" }, move: "twirl" },
  { line: { id: "princess-chat-4", text: "Can I have a hug?\n可以抱一下嗎？" }, move: "hug", join: "hug" },
  { line: { id: "princess-chat-5", text: "Hello, my friend! I'm so happy to see you!\n嗨，我的朋友！見到你好開心！" }, move: "wave" },
  { line: { id: "princess-chat-6", text: "Hi! I missed you!\n嗨！我好想你喔！" }, move: "wave" },
  { line: { id: "princess-chat-7", text: "Shall we play together today?\n今天一起玩好嗎？" }, move: "curtsy" },
  { line: { id: "princess-chat-8", text: "You make me smile!\n你讓我好開心！" }, move: "twirl" },
  { line: { id: "princess-chat-9", text: "Thank you for being my friend!\n謝謝你當我的朋友！" }, move: "hug", join: "hug" },
];

/** 每位公主自己的故事裡會說的話；語音檔名是 princess-talk-公主-序號，新的加在最後面 */
export const PRINCESS_TALK: Readonly<Record<string, readonly Line[]>> = {
  "snow-white": [
    { id: "princess-talk-snow-white-1", text: "The seven dwarfs say hello!\n七個小矮人跟你問好！" },
    { id: "princess-talk-snow-white-2", text: "Let's share a big red apple!\n我們一起分一顆紅蘋果吧！" },
    { id: "princess-talk-snow-white-3", text: "Mirror, mirror, everyone is special!\n魔鏡魔鏡，每個人都很特別！" },
    { id: "princess-talk-snow-white-4", text: "The forest animals are my friends!\n森林裡的動物都是我的朋友！" },
  ],
  "cinderella": [
    { id: "princess-talk-cinderella-1", text: "Let's go to the ball!\n我們一起去舞會吧！" },
    { id: "princess-talk-cinderella-2", text: "My glass slipper is so sparkly!\n我的玻璃鞋好閃亮！" },
    { id: "princess-talk-cinderella-3", text: "A pumpkin turned into a coach!\n南瓜變成了馬車！" },
    { id: "princess-talk-cinderella-4", text: "We must be home by midnight!\n我們要在半夜十二點前回家喔！" },
  ],
  "rapunzel": [
    { id: "princess-talk-rapunzel-1", text: "My hair is so, so long!\n我的頭髮好長好長！" },
    { id: "princess-talk-rapunzel-2", text: "I can see so far from my tower!\n從高塔上可以看好遠！" },
    { id: "princess-talk-rapunzel-3", text: "Will you help me brush my hair?\n可以幫我梳頭髮嗎？" },
    { id: "princess-talk-rapunzel-4", text: "Let's sing a song by the window!\n我們在窗邊一起唱歌吧！" },
  ],
  "sleeping-beauty": [
    { id: "princess-talk-sleeping-beauty-1", text: "I had a very long sleep!\n我睡了好久好久！" },
    { id: "princess-talk-sleeping-beauty-2", text: "Good morning! Did you sleep well?\n早安！你睡得好嗎？" },
    { id: "princess-talk-sleeping-beauty-3", text: "Look! The roses are blooming!\n你看！玫瑰花開了！" },
    { id: "princess-talk-sleeping-beauty-4", text: "The kind fairies gave me lovely gifts!\n好心的仙子送我好多禮物！" },
  ],
  "mermaid": [
    { id: "princess-talk-mermaid-1", text: "I can swim with the fish!\n我可以跟魚一起游泳！" },
    { id: "princess-talk-mermaid-2", text: "Listen to the sea in this shell!\n聽聽貝殼裡的海浪聲！" },
    { id: "princess-talk-mermaid-3", text: "Now I can walk and dance!\n現在我可以走路跳舞了！" },
    { id: "princess-talk-mermaid-4", text: "The waves are singing a song!\n海浪在唱歌呢！" },
  ],
  "thumbelina": [
    { id: "princess-talk-thumbelina-1", text: "I am as tiny as your thumb!\n我跟你的大拇指一樣小！" },
    { id: "princess-talk-thumbelina-2", text: "I sleep in a walnut shell!\n我睡在核桃殼裡！" },
    { id: "princess-talk-thumbelina-3", text: "A swallow helped me fly!\n小燕子帶我飛！" },
    { id: "princess-talk-thumbelina-4", text: "Flowers are my home!\n花朵是我的家！" },
  ],
  "kaguya": [
    { id: "princess-talk-kaguya-1", text: "I was found in a shining bamboo!\n我是在發光的竹子裡被找到的！" },
    { id: "princess-talk-kaguya-2", text: "The moon is my home!\n月亮是我的家！" },
    { id: "princess-talk-kaguya-3", text: "Let's look at the moon tonight!\n今晚一起看月亮吧！" },
    { id: "princess-talk-kaguya-4", text: "The moon rabbit says hello!\n月亮上的兔子跟你問好！" },
  ],
  "star": [
    { id: "princess-talk-star-1", text: "I came down from the stars!\n我從星星上下來的！" },
    { id: "princess-talk-star-2", text: "Make a wish on a star!\n對星星許個願吧！" },
    { id: "princess-talk-star-3", text: "You shine like a star!\n你像星星一樣閃亮！" },
    { id: "princess-talk-star-4", text: "Let's count the stars tonight!\n今晚一起數星星吧！" },
  ],
};
