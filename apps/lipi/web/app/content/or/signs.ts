import { letter } from "../make";
import type { Lesson } from "../types";

export const signs: Lesson[] = [
  {
    id: "signs-ka",
    title: "Vowel signs on କ",
    kind: "letters",
    notes: [
      "After a consonant, a vowel is written as a sign around it, and takes the place of the ଅ in it: କ is ka, କି is ki.",
      "A sign can stand after, above, below or before its letter. କେ is said ke, though its sign comes first.",
    ],
    items: [
      letter("କା", "sign-kaa", "kā", "the sign of ଆ, after"),
      letter("କି", "sign-ki", "ki", "the sign of ଇ, above", { sound: "ki" }),
      letter("କୀ", "sign-kii", "kī", "the sign of ଈ, after", { sound: "ki" }),
      letter("କୁ", "sign-ku", "ku", "the sign of ଉ, below", { sound: "ku" }),
      letter("କୂ", "sign-kuu", "kū", "the sign of ଊ, below", { sound: "ku" }),
      letter("କୃ", "sign-kru", "kṛu", "the sign of ଋ, below"),
      letter("କେ", "sign-ke", "ke", "the sign of ଏ, before"),
      letter("କୈ", "sign-kai", "kai", "the sign of ଐ, before and above"),
      letter("କୋ", "sign-ko", "ko", "the sign of ଓ, on both sides"),
      letter("କୌ", "sign-kau", "kau", "the sign of ଔ, on both sides and above"),
    ],
  },
  {
    id: "signs-others",
    title: "Vowel signs on other letters",
    kind: "letters",
    notes: ["The signs stay the same on every consonant. Read the consonant, then the sign."],
    items: [
      letter("ମା", "sign-maa", "mā", "ମ with ଆ. Also the word for mother"),
      letter("ପି", "sign-pi", "pi", "ପ with ଇ"),
      letter("ନୀ", "sign-nii", "nī", "ନ with ଈ"),
      letter("ଗୁ", "sign-gu", "gu", "ଗ with ଉ"),
      letter("ଭୂ", "sign-bhuu", "bhū", "ଭ with ଊ"),
      letter("ଦେ", "sign-de", "de", "ଦ with ଏ"),
      letter("ସୈ", "sign-sai", "sai", "ସ with ଐ"),
      letter("ବୋ", "sign-bo", "bo", "ବ with ଓ"),
      letter("ଚୌ", "sign-chau", "chau", "ଚ with ଔ"),
    ],
  },
];
