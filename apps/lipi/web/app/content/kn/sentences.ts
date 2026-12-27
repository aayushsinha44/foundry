import type { Lesson } from "../types";

export const sentences: Lesson[] = [
  {
    id: "sentences-meeting",
    title: "Meeting someone",
    kind: "sentences",
    notes: ["ನೀವು (nīvu) is the polite you. Use it with anyone you do not know well."],
    items: [
      { id: "say-namaskaara", text: "ನಮಸ್ಕಾರ.", roman: "namaskāra", meaning: "Hello." },
      { id: "say-my-name", text: "ನನ್ನ ಹೆಸರು ರವಿ.", roman: "nanna hesaru ravi", meaning: "My name is Ravi." },
      { id: "say-your-name", text: "ನಿಮ್ಮ ಹೆಸರು ಏನು?", roman: "nimma hesaru ēnu?", meaning: "What is your name?" },
      { id: "say-how-are-you", text: "ನೀವು ಹೇಗಿದ್ದೀರಿ?", roman: "nīvu hēgiddīri?", meaning: "How are you?" },
      { id: "say-i-am-well", text: "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ.", roman: "nānu chennāgiddēne", meaning: "I am well." },
      { id: "say-eaten", text: "ಊಟ ಆಯ್ತಾ?", roman: "ūṭa āytā?", meaning: "Have you eaten?" },
      { id: "say-what-is-this", text: "ಇದು ಏನು?", roman: "idu ēnu?", meaning: "What is this?" },
      { id: "say-how-much", text: "ಇದು ಎಷ್ಟು?", roman: "idu eṣṭu?", meaning: "How much is this?" },
      { id: "say-want-water", text: "ನನಗೆ ನೀರು ಬೇಕು.", roman: "nanage nīru bēku", meaning: "I want water." },
      { id: "say-thanks", text: "ಧನ್ಯವಾದ.", roman: "dhanyavāda", meaning: "Thank you." },
    ],
  },
];
