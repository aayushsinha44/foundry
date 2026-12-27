import { letter } from "../make";
import type { Lesson } from "../types";

/** Joined letters, each heard in a word that has them, as they are hard to say alone. */
const joined = (text: string, id: string, roman: string, say: string, meaning: string) => letter(text, `joined-${id}`, roman, meaning, { say });

export const joinedLetters: Lesson[] = [
  {
    id: "joined-1",
    title: "Joined letters: ନ୍ତ to ଣ୍ଡ",
    kind: "letters",
    notes: ["When no vowel comes between two consonants, they are written as one shape. Here each is heard in a word."],
    items: [
      joined("ନ୍ତ", "nta", "nta", "ବସନ୍ତ", "in basanta, spring"),
      joined("ନ୍ଦ", "nda", "nda", "ଚନ୍ଦନ", "in chandana, sandalwood"),
      joined("ମ୍ବ", "mba", "mba", "ଆମ୍ବ", "in āmba, mango"),
      joined("ଙ୍କ", "nka", "ṅka", "ଅଙ୍କ", "in aṅka, a sum"),
      joined("ଞ୍ଚ", "ncha", "ñcha", "ପାଞ୍ଚ", "in pāñcha, five"),
      joined("ଣ୍ଡ", "nnda", "ṇḍa", "ଅଣ୍ଡା", "in aṇḍā, egg"),
    ],
  },
  {
    id: "joined-2",
    title: "Joined letters: ସ୍ତ to ଲ୍ଲ",
    kind: "letters",
    items: [
      joined("ସ୍ତ", "sta", "sta", "ପୁସ୍ତକ", "in pustaka, book"),
      joined("ଷ୍ଟ", "ssta", "ṣṭa", "କଷ୍ଟ", "in kaṣṭa, hardship"),
      joined("କ୍ତ", "kta", "kta", "ରକ୍ତ", "in rakta, blood"),
      joined("ଦ୍ଧ", "ddha", "ddha", "ଯୁଦ୍ଧ", "in juddha, war"),
      joined("ଚ୍ଛ", "chchha", "chchha", "ଇଚ୍ଛା", "in ichchhā, wish"),
      joined("ଲ୍ଲ", "lla", "lla", "ଜିଲ୍ଲା", "in jillā, district"),
    ],
  },
  {
    id: "joined-3",
    title: "Joined letters with ର and ଯ",
    kind: "letters",
    notes: [
      "ର changes shape: after a consonant it goes below, as in ପ୍ର. Before one it goes on top, as in ର୍ମ.",
      "ଜ୍ଞ is written j and ñ, but said gya.",
    ],
    items: [
      joined("ପ୍ର", "pra", "pra", "ପ୍ରଥମ", "in prathama, first"),
      joined("ତ୍ର", "tra", "tra", "ଚିତ୍ର", "in chitra, picture"),
      joined("ର୍ମ", "rma", "rma", "ଧର୍ମ", "in dharma, duty or religion"),
      joined("ଦ୍ୟ", "dya", "dya", "ବିଦ୍ୟା", "in bidyā, learning"),
      joined("ଜ୍ଞ", "gya", "jña", "ଜ୍ଞାନ", "in jñāna, knowledge"),
      joined("ଶ୍ର", "shra", "śra", "ଶ୍ରମ", "in śrama, labour"),
    ],
  },
];
