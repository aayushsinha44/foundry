import { letter } from "../make";
import type { Lesson } from "../types";

const BREATH = "Letters come in pairs: the second of each pair is the first with a puff of breath.";

export const letters: Lesson[] = [
  {
    id: "vowels-1",
    title: "Vowels: ଅ to ଊ",
    kind: "letters",
    notes: [
      "ଅ is not the a of but. It is said with round lips, like o in hot. We write it a, as in Odisha's own names.",
      "ଇ and ଈ sound the same today, and so do ଉ and ଊ. Which one to write is learned with each word.",
    ],
    items: [
      letter("ଅ", "a", "a", "like o in hot, with round lips"),
      letter("ଆ", "aa", "ā", "like a in father"),
      letter("ଇ", "i", "i", "like i in sit", { sound: "i" }),
      letter("ଈ", "ii", "ī", "the same as ଇ today", { sound: "i" }),
      letter("ଉ", "u", "u", "like u in put", { sound: "u" }),
      letter("ଊ", "uu", "ū", "the same as ଉ today", { sound: "u" }),
    ],
  },
  {
    id: "vowels-2",
    title: "Vowels: ଋ to ଅଃ",
    kind: "letters",
    notes: ["The last three are not vowels but signs that follow one. They are shown with ଅ."],
    items: [
      letter("ଋ", "ru", "ṛu", "like ru in ruin, said quickly"),
      letter("ଏ", "e", "e", "like e in bed, a little longer"),
      letter("ଐ", "ai", "ai", "oi, close to oy in boy"),
      letter("ଓ", "o", "o", "like o in go"),
      letter("ଔ", "au", "au", "ଅ and ଉ run together, close to ow in low"),
      letter("ଅଂ", "am", "aṁ", "ଅ, ending like ng in song"),
      letter("ଅଃ", "ah", "aḥ", "ଅ, then a soft breath"),
      letter("ଅଁ", "an", "am̐", "ଅ, said through the nose"),
    ],
  },
  {
    id: "consonants-ka",
    title: "Consonants: କ to ଙ",
    kind: "letters",
    notes: ["Every consonant is said with ଅ after it, so କ is close to kaw. This row is made at the back of the mouth.", BREATH],
    items: [
      letter("କ", "ka", "ka", "like k in skin"),
      letter("ଖ", "kha", "kha", "like k in kite, with more breath"),
      letter("ଗ", "ga", "ga", "like g in go"),
      letter("ଘ", "gha", "gha", "like gh in dog house"),
      letter("ଙ", "nga", "ṅa", "like ng in sing"),
    ],
  },
  {
    id: "consonants-cha",
    title: "Consonants: ଚ to ଞ",
    kind: "letters",
    notes: ["This row is made with the tongue against the roof of the mouth."],
    items: [
      letter("ଚ", "cha", "cha", "like ch in much"),
      letter("ଛ", "chha", "chha", "like ch in church, with more breath"),
      letter("ଜ", "ja", "ja", "like j in job"),
      letter("ଝ", "jha", "jha", "like j, with a puff of breath"),
      letter("ଞ", "nya", "ña", "like ny in canyon"),
    ],
  },
  {
    id: "consonants-tta",
    title: "Consonants: ଟ to ଢ଼",
    kind: "letters",
    notes: [
      "Curl the tip of the tongue back to touch the roof of the mouth. A dot under the Latin letter marks these sounds.",
      "ଡ and ଢ with a dot below, ଡ଼ and ଢ଼, are flapped: the tongue only brushes past. ଓଡ଼ିଆ itself has one.",
    ],
    items: [
      letter("ଟ", "tta", "ṭa", "like t in star, tongue curled back"),
      letter("ଠ", "ttha", "ṭha", "ṭa, with a puff of breath"),
      letter("ଡ", "dda", "ḍa", "like d in dog, tongue curled back"),
      letter("ଢ", "ddha", "ḍha", "ḍa, with a puff of breath"),
      letter("ଣ", "nna", "ṇa", "like n, tongue curled back"),
      letter("ଡ଼", "rra", "ṛa", "a flapped r, tongue curled back"),
      letter("ଢ଼", "rrha", "ṛha", "ṛa, with a puff of breath"),
    ],
  },
  {
    id: "consonants-ta",
    title: "Consonants: ତ to ନ",
    kind: "letters",
    notes: ["Now touch the back of the upper teeth with the tip of the tongue. English has no exact match for these."],
    items: [
      letter("ତ", "ta", "ta", "a soft t, tongue on the teeth"),
      letter("ଥ", "tha", "tha", "ta, with a puff of breath. Not th in thin"),
      letter("ଦ", "da", "da", "close to th in this"),
      letter("ଧ", "dha", "dha", "da, with a puff of breath"),
      letter("ନ", "na", "na", "like n in not"),
    ],
  },
  {
    id: "consonants-pa",
    title: "Consonants: ପ to ମ",
    kind: "letters",
    notes: ["This row is made with the lips."],
    items: [
      letter("ପ", "pa", "pa", "like p in spot"),
      letter("ଫ", "pha", "pha", "like p, with more breath"),
      letter("ବ", "ba", "ba", "like b in box"),
      letter("ଭ", "bha", "bha", "like bh in club house"),
      letter("ମ", "ma", "ma", "like m in mop"),
    ],
  },
  {
    id: "consonants-ya",
    title: "Consonants: ଯ to ୱ",
    kind: "letters",
    notes: ["ଯ looks like ୟ without its extra stroke, but is said as ଜ. Odia has two l sounds, ଲ and ଳ, and words change meaning with them."],
    items: [
      letter("ଯ", "ja-2", "ja", "the same as ଜ"),
      letter("ୟ", "ya", "ya", "like y in yes"),
      letter("ର", "ra", "ra", "a light, tapped r"),
      letter("ଲ", "la", "la", "like l in lot"),
      letter("ଳ", "lla", "ḷa", "like l, tongue curled back"),
      letter("ୱ", "wa", "wa", "like w in want"),
    ],
  },
  {
    id: "consonants-sha",
    title: "Consonants: ଶ to କ୍ଷ",
    kind: "letters",
    notes: ["ଶ, ଷ and ସ are all said as s today. Words are still spelled with one or another."],
    items: [
      letter("ଶ", "sha", "śa", "like s in song", { sound: "s" }),
      letter("ଷ", "ssa", "ṣa", "the same as ଶ today", { sound: "s" }),
      letter("ସ", "sa", "sa", "like s in song, too", { sound: "s" }),
      letter("ହ", "ha", "ha", "like h in hot"),
      letter("କ୍ଷ", "ksha", "kṣa", "k and s joined, often said khya"),
    ],
  },
];
