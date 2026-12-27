import type { Language } from "../types";
import { grammar } from "./grammar";
import { letters } from "./letters";
import { numbers } from "./numbers";
import { sentences } from "./sentences";
import { words } from "./words";

export const odia: Language = {
  code: "or",
  name: "Odia",
  nativeName: "ଓଡ଼ିଆ",
  letter: "ଓ",
  units: {
    seedling: [
      { title: "Letters", text: "The letters of the barnamala, and how each one sounds.", lessons: letters },
      { title: "Numbers", text: "Counting, and the digits as Odia writes them.", lessons: numbers },
      { title: "First words", text: "Five words for each vowel, with a photo.", lessons: words },
      { title: "Sentences", text: "Short things to say from day one.", lessons: sentences },
      { title: "Grammar", text: "How a sentence is put together.", lessons: grammar },
    ],
  },
};
