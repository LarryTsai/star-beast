/**
 * 台詞的錄音檔名為「分類-序號」，例如 add-1.mp3。
 * 新台詞請加在該分類最後面，避免既有錄音對錯句子。
 */
const TEXTS = {
  greeting: ["嗨！你來啦！"],
  add: ["耶！我又變強了！", "你好棒喔！", "謝謝你給我星星！", "我們一起加油！"],
  almostEvolve: ["快要進化了！"],
  subtract: ["沒關係，我們再努力！", "下一次一定會更棒！", "我們一起加油，好嗎？"],
  dailyLimit: ["今天的星星收滿滿囉！找爸爸媽媽一起來看！"],
  evolutionReady: ["哇！我準備好要進化了！"],
  evolved: ["哇！我變得更厲害了！"],
  saveFailed: ["咦？剛剛沒有存好，再試一次好嗎？"],
  headPat: ["再摸一次嘛！", "你找我嗎？", "嘻嘻，好舒服喔！"],
  tickle: ["嘿嘿！不要搔癢啦！", "哈哈，好癢喔！", "再來一次！"],
  surprised: ["哇！那是什麼？", "咦？我的尾巴！"],
  hug: ["抱抱！", "我最喜歡你了！"],
  sleepy: ["呼……休息一下！", "有點想睡覺了……"],
  funny: ["哎呀！", "等等我嘛！", "噗！我放了一個屁！"],
  sneeze: ["哈……哈啾！", "哈啾！嚇我一跳！"],
  happy: ["耶！今天好開心！", "陪我玩嘛！"],
  // 每種魔法有自己的咒語，節奏都像「叭哩叭哩不」：兩個音重複兩次，再用一個字收尾
  zap: ["看我的閃電衝刺！", "劈哩啪啦！", "滋啦滋啦砰！閃電來囉！"],
  glow: ["啾咪啾咪亮！亮晶晶！", "啾咪啾咪亮！變變變！", "啾咪啾咪亮！"],
  visitHello: ["嗨！我來找你玩囉！"],
  visitWelcome: ["歡迎歡迎！", "你來啦！好開心！"],
  visitDance: ["我們來跳舞吧！"],
  visitCatch: ["接住！接住！"],
  visitCatchReply: ["換你囉！"],
  visitOops: ["哎呀！我跌倒了！"],
  visitCare: ["哎呀！你還好嗎？"],
  visitGift: ["噗嚕噗嚕咻！送你一顆星星！"],
  visitThanks: ["哇！謝謝你！"],
  visitRest: ["呼……休息一下！"],
  giftReady: ["哇！星星夠了，可以拿禮物囉！"],
  newGear: ["你看你看！我變帥了！"],
  levelUp: ["我又變強壯了！"],
  toyBox: ["有禮物盒耶！快打開！"],
  friendHome: ["歡迎來我家玩！"],
  /** 進化變身時唸的咒語，來自孩子自己學到的「叭哩叭哩不」 */
  spell: ["叭哩叭哩不！變！"],
  /** 打開禮物盒時唸的咒語 */
  giftSpell: ["咕嚕咕嚕碰！打開！"],
  findAgain: ["差一點點！再找找看！", "沒關係，再試一次！"],
  findDone: ["哇！你全部都找到了！好厲害！"],
  // 聖誕老公公來玩時說的話
  santaHello: ["呵呵呵！聖誕快樂！", "呵呵呵！我是聖誕老公公！", "我坐著麋鹿雪橇來找你囉！"],
  santaDance: ["呵呵呵！一起跳聖誕舞！", "叮叮噹，叮叮噹！一起搖一搖！"],
  santaGift: ["你今天好乖，送你一個禮物！", "這是給你的聖誕禮物！"],
  santaThanks: ["哇！謝謝聖誕老公公！", "聖誕快樂！我好開心！"],
  santaRest: ["呵呵呵！送了好多禮物，休息一下！"],
} as const;

export type LinePool = keyof typeof TEXTS;

export interface Line {
  id: string;
  text: string;
}

export const linesOf = (pool: LinePool): Line[] =>
  TEXTS[pool].map((text, index) => ({ id: `${pool}-${index + 1}`, text }));

export const ALL_LINES: Line[] = (Object.keys(TEXTS) as LinePool[]).flatMap(linesOf);

/** 隨機挑一句；有其他選擇時不重複上一句 */
export function pickLine(pool: LinePool, previousId?: string): Line {
  const all = linesOf(pool);
  const fresh = all.filter((line) => line.id !== previousId);
  const choices = fresh.length > 0 ? fresh : all;
  return choices[Math.floor(Math.random() * choices.length)]!;
}
