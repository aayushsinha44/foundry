import type { Lesson } from "../types";

export const grammar: Lesson[] = [
  {
    id: "grammar-word-order",
    title: "The verb comes last",
    kind: "grammar",
    notes: [
      "English says I eat rice. Kannada says I rice eat: who, then what, then the verb.",
      "The end of the verb shows who does it: -ēne for I, -āne for he, -āḷe for she, -ēve for we.",
      "There is no word for is. ಇದು ಮನೆ is, word for word, this house.",
    ],
    items: [
      { id: "say-i-eat", text: "ನಾನು ಅನ್ನ ತಿನ್ನುತ್ತೇನೆ.", roman: "nānu anna tinnuttēne", meaning: "I eat rice." },
      { id: "say-he-drinks", text: "ಅವನು ನೀರು ಕುಡಿಯುತ್ತಾನೆ.", roman: "avanu nīru kuḍiyuttāne", meaning: "He drinks water." },
      { id: "say-she-reads", text: "ಅವಳು ಪುಸ್ತಕ ಓದುತ್ತಾಳೆ.", roman: "avaḷu pustaka ōduttāḷe", meaning: "She reads a book." },
      { id: "say-we-learn", text: "ನಾವು ಕನ್ನಡ ಕಲಿಯುತ್ತೇವೆ.", roman: "nāvu kannaḍa kaliyuttēve", meaning: "We learn Kannada." },
      { id: "say-this-house", text: "ಇದು ಮನೆ.", roman: "idu mane", meaning: "This is a house." },
    ],
  },
];
