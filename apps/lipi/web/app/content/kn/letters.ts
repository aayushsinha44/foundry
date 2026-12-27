import type { Item, Lesson } from "../types";

const letter = (text: string, id: string, roman: string, meaning: string, more?: Partial<Item>): Item => ({
  id: `letter-${id}`,
  text,
  roman,
  meaning,
  ...more,
});

const BREATH = "Letters come in pairs: the second of each pair is the first with a puff of breath.";

export const letters: Lesson[] = [
  {
    id: "vowels-1",
    title: "Vowels: ಅ to ಋ",
    kind: "letters",
    notes: ["Kannada is written as it sounds. Vowels come in pairs, a short one and a long one. Hold the long one about twice as long."],
    items: [
      letter("ಅ", "a", "a", "like u in but"),
      letter("ಆ", "aa", "ā", "like a in father"),
      letter("ಇ", "i", "i", "like i in sit"),
      letter("ಈ", "ii", "ī", "like ee in see"),
      letter("ಉ", "u", "u", "like u in put"),
      letter("ಊ", "uu", "ū", "like oo in moon"),
      letter("ಋ", "ru", "ṛu", "like ru in ruin, said quickly"),
    ],
  },
  {
    id: "vowels-2",
    title: "Vowels: ಎ to ಅಃ",
    kind: "letters",
    notes: ["The last two, ಅಂ and ಅಃ, are not vowels but signs that follow one. They are shown with ಅ."],
    items: [
      letter("ಎ", "e", "e", "like e in bed"),
      letter("ಏ", "ee", "ē", "like a in late, held long"),
      letter("ಐ", "ai", "ai", "like i in bike"),
      letter("ಒ", "o", "o", "like o in go, cut short"),
      letter("ಓ", "oo", "ō", "like o in go, held long"),
      letter("ಔ", "au", "au", "like ow in cow"),
      letter("ಅಂ", "am", "aṁ", "like um in hum"),
      letter("ಅಃ", "ah", "aḥ", "a, then a soft breath: aha"),
    ],
  },
  {
    id: "consonants-ka",
    title: "Consonants: ಕ to ಙ",
    kind: "letters",
    notes: ["Every consonant is said with a short a after it. This row is made at the back of the mouth.", BREATH],
    items: [
      letter("ಕ", "ka", "ka", "like k in skin"),
      letter("ಖ", "kha", "kha", "like k in kite, with more breath"),
      letter("ಗ", "ga", "ga", "like g in gum"),
      letter("ಘ", "gha", "gha", "like gh in dog house"),
      letter("ಙ", "nga", "ṅa", "like ng in sing. Rare in today's words"),
    ],
  },
  {
    id: "consonants-cha",
    title: "Consonants: ಚ to ಞ",
    kind: "letters",
    notes: ["This row is made with the tongue against the roof of the mouth."],
    items: [
      letter("ಚ", "cha", "cha", "like ch in much"),
      letter("ಛ", "chha", "chha", "like ch in church, with more breath"),
      letter("ಜ", "ja", "ja", "like j in jug"),
      letter("ಝ", "jha", "jha", "like j, with a puff of breath"),
      letter("ಞ", "nya", "ña", "like ny in canyon. Rare in today's words"),
    ],
  },
  {
    id: "consonants-tta",
    title: "Consonants: ಟ to ಣ",
    kind: "letters",
    notes: ["Curl the tip of the tongue back to touch the roof of the mouth. A dot under the Latin letter marks these sounds."],
    items: [
      letter("ಟ", "tta", "ṭa", "like t in star, tongue curled back"),
      letter("ಠ", "ttha", "ṭha", "ṭa, with a puff of breath"),
      letter("ಡ", "dda", "ḍa", "like d in duck, tongue curled back"),
      letter("ಢ", "ddha", "ḍha", "ḍa, with a puff of breath"),
      letter("ಣ", "nna", "ṇa", "like n, tongue curled back"),
    ],
  },
  {
    id: "consonants-ta",
    title: "Consonants: ತ to ನ",
    kind: "letters",
    notes: ["Now touch the back of the upper teeth with the tip of the tongue. English has no exact match for these."],
    items: [
      letter("ತ", "ta", "ta", "a soft t, tongue on the teeth"),
      letter("ಥ", "tha", "tha", "ta, with a puff of breath. Not th in thin"),
      letter("ದ", "da", "da", "close to th in this"),
      letter("ಧ", "dha", "dha", "da, with a puff of breath"),
      letter("ನ", "na", "na", "like n in nut"),
    ],
  },
  {
    id: "consonants-pa",
    title: "Consonants: ಪ to ಮ",
    kind: "letters",
    notes: ["This row is made with the lips."],
    items: [
      letter("ಪ", "pa", "pa", "like p in spin"),
      letter("ಫ", "pha", "pha", "like p, with more breath. Often said as f"),
      letter("ಬ", "ba", "ba", "like b in bus"),
      letter("ಭ", "bha", "bha", "like bh in club house"),
      letter("ಮ", "ma", "ma", "like m in mug"),
    ],
  },
  {
    id: "consonants-ya",
    title: "Consonants: ಯ to ವ",
    kind: "letters",
    items: [
      letter("ಯ", "ya", "ya", "like y in yum"),
      letter("ರ", "ra", "ra", "a light, tapped r"),
      letter("ಲ", "la", "la", "like l in luck"),
      letter("ವ", "va", "va", "between v and w"),
    ],
  },
  {
    id: "consonants-sha",
    title: "Consonants: ಶ to ಳ",
    kind: "letters",
    notes: ["ಶ and ಷ sound almost the same today, but words are spelled with one or the other."],
    items: [
      letter("ಶ", "sha", "śa", "like sh in shut"),
      letter("ಷ", "ssa", "ṣa", "like sh, tongue curled back", { twin: "letter-sha" }),
      letter("ಸ", "sa", "sa", "like s in sun"),
      letter("ಹ", "ha", "ha", "like h in hut"),
      letter("ಳ", "lla", "ḷa", "like l, tongue curled back"),
    ],
  },
];
