import type { Language } from "../types";
import { grammar } from "./grammar";
import { letters } from "./letters";
import { numbers } from "./numbers";
import { sentences } from "./sentences";
import { words } from "./words";

export const kannada: Language = {
  code: "kn",
  name: "Kannada",
  nativeName: "ಕನ್ನಡ",
  letter: "ಕ",
  units: {
    seedling: [
      { title: "Letters", text: "The 49 letters of the varnamale, and how each one sounds.", lessons: letters },
      { title: "Numbers", text: "Counting, and the digits as Kannada writes them.", lessons: numbers },
      { title: "First words", text: "Five words for each vowel, with a photo.", lessons: words },
      { title: "Sentences", text: "Short things to say from day one.", lessons: sentences },
      { title: "Grammar", text: "How a sentence is put together.", lessons: grammar },
    ],
  },
};
