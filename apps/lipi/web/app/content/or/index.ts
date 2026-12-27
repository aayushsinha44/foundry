import type { Language } from "../types";
import { conversations } from "./conversations";
import { grammar } from "./grammar";
import { joinedLetters } from "./joined";
import { letters } from "./letters";
import { numbers } from "./numbers";
import { register } from "./register";
import { sayings } from "./sayings";
import { sentences } from "./sentences";
import { signs } from "./signs";
import { stories } from "./stories";
import { tenses } from "./tenses";
import { time } from "./time";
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
    sapling: [
      { title: "Vowel signs", text: "How a vowel is written after a consonant.", lessons: signs },
      { title: "Joined letters", text: "Two consonants in one shape.", lessons: joinedLetters },
      { title: "Time and questions", text: "Days, parts of the day, and how to ask.", lessons: time },
      { title: "Tenses and endings", text: "Now, before and later, saying no, and where things are.", lessons: tenses },
      { title: "Conversations", text: "What to say at the market, on the road, at home and at the table.", lessons: conversations },
    ],
    banyan: [
      { title: "Stories", text: "Whole stories, a line at a time.", lessons: stories },
      { title: "Sayings", text: "Idioms and proverbs people use.", lessons: sayings },
      { title: "Formal and spoken", text: "Whom to call what, and how writing differs from speech.", lessons: register },
    ],
  },
};
