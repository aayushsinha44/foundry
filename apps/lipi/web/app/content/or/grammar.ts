import type { Lesson } from "../types";

export const grammar: Lesson[] = [
  {
    id: "grammar-word-order",
    title: "The verb comes last",
    kind: "grammar",
    notes: [
      "English says I eat rice. Odia says I rice eat: who, then what, then the verb.",
      "The end of the verb shows who does it: -e for I, he and she, -u for we, -anti for they.",
      "ସେ (se) is both he and she. And there is no word for is: ଏଇଟା ଗୋଟିଏ ଘର is, word for word, this one house.",
    ],
    items: [
      { id: "say-i-eat", text: "ମୁଁ ଭାତ ଖାଏ।", roman: "mum̐ bhāta khāe", meaning: "I eat rice." },
      { id: "say-she-drinks", text: "ସେ ପାଣି ପିଏ।", roman: "se pāṇi pie", meaning: "She drinks water." },
      { id: "say-they-read", text: "ସେମାନେ ବହି ପଢ଼ନ୍ତି।", roman: "semāne bahi paṛhanti", meaning: "They read books." },
      { id: "say-we-learn", text: "ଆମେ ଓଡ଼ିଆ ଶିଖୁ।", roman: "āme oṛiā śikhu", meaning: "We learn Odia." },
      { id: "say-this-house", text: "ଏଇଟା ଗୋଟିଏ ଘର।", roman: "eiṭā goṭie ghara", meaning: "This is a house." },
    ],
  },
];
