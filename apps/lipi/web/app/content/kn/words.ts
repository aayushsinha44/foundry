import type { Lesson } from "../types";

type Word = [text: string, id: string, roman: string, meaning: string];

const lesson = (letter: string, id: string, words: Word[], notes?: string[]): Lesson => ({
  id: `words-${id}`,
  title: `Words with ${letter}`,
  kind: "words",
  notes,
  items: words.map(([text, id, roman, meaning]) => ({ id, text, roman, meaning })),
});

export const words: Lesson[] = [
  lesson("ಅ", "a", [
    ["ಅಮ್ಮ", "amma", "amma", "mother"],
    ["ಅಕ್ಕಿ", "akki", "akki", "rice (uncooked)"],
    ["ಅಳಿಲು", "alilu", "aḷilu", "squirrel"],
    ["ಅರಮನೆ", "aramane", "aramane", "palace"],
    ["ಅನಾನಸ್", "ananas", "anānas", "pineapple"],
  ]),
  lesson("ಆ", "aa", [
    ["ಆನೆ", "aane", "āne", "elephant"],
    ["ಆಮೆ", "aame", "āme", "tortoise"],
    ["ಆಕಾಶ", "aakaasha", "ākāśa", "sky"],
    ["ಆಡು", "aadu", "āḍu", "goat"],
    ["ಆಲೂಗಡ್ಡೆ", "aalugadde", "ālūgaḍḍe", "potato"],
  ]),
  lesson("ಇ", "i", [
    ["ಇಲಿ", "ili", "ili", "mouse"],
    ["ಇರುವೆ", "iruve", "iruve", "ant"],
    ["ಇಡ್ಲಿ", "idli", "iḍli", "idli"],
    ["ಇಟ್ಟಿಗೆ", "ittige", "iṭṭige", "brick"],
    ["ಇಬ್ಬನಿ", "ibbani", "ibbani", "dew"],
  ]),
  lesson("ಈ", "ii", [
    ["ಈರುಳ್ಳಿ", "iirulli", "īruḷḷi", "onion"],
    ["ಈಜು", "iiju", "īju", "swim"],
    ["ಈಟಿ", "iiti", "īṭi", "spear"],
    ["ಈಶ್ವರ", "iishvara", "īśvara", "Lord Shiva"],
    ["ಈಚಲ ಮರ", "iichala-mara", "īchala mara", "date palm"],
  ]),
  lesson("ಉ", "u", [
    ["ಉಪ್ಪು", "uppu", "uppu", "salt"],
    ["ಉಂಗುರ", "ungura", "uṅgura", "ring"],
    ["ಉಗುರು", "uguru", "uguru", "nail (of a finger)"],
    ["ಉಯ್ಯಾಲೆ", "uyyaale", "uyyāle", "swing"],
    ["ಉದ್ಯಾನ", "udyaana", "udyāna", "garden"],
  ]),
  lesson("ಊ", "uu", [
    ["ಊಟ", "uuta", "ūṭa", "meal"],
    ["ಊರು", "uuru", "ūru", "village or town"],
    ["ಊದುಬತ್ತಿ", "uudubatti", "ūdubatti", "incense stick"],
    ["ಊರುಗೋಲು", "uurugolu", "ūrugōlu", "walking stick"],
    ["ಊಸರವಳ್ಳಿ", "uusaravalli", "ūsaravaḷḷi", "chameleon"],
  ]),
  lesson(
    "ಋ",
    "ru",
    [
      ["ಋಷಿ", "rushi", "ṛuṣi", "sage"],
      ["ಋತು", "rutu", "ṛutu", "season"],
      ["ಋಗ್ವೇದ", "rugveda", "ṛugvēda", "Rigveda"],
      ["ಕೃಷಿ", "krushi", "kṛuṣi", "farming"],
      ["ವೃತ್ತ", "vrutta", "vṛutta", "circle"],
    ],
    ["Few words start with ಋ. After a consonant it is written as a sign below it, ೃ, as in the last two words."],
  ),
  lesson("ಎ", "e", [
    ["ಎಲೆ", "ele", "ele", "leaf"],
    ["ಎಮ್ಮೆ", "emme", "emme", "buffalo"],
    ["ಎಣ್ಣೆ", "enne", "eṇṇe", "oil"],
    ["ಎತ್ತು", "ettu", "ettu", "ox"],
    ["ಎಳನೀರು", "elaniiru", "eḷanīru", "tender coconut"],
  ]),
  lesson("ಏ", "ee", [
    ["ಏಣಿ", "eeni", "ēṇi", "ladder"],
    ["ಏಲಕ್ಕಿ", "eelakki", "ēlakki", "cardamom"],
    ["ಏಡಿ", "eedi", "ēḍi", "crab"],
    ["ಏಳು", "eelu", "ēḷu", "seven"],
    ["ಏರೋಪ್ಲೇನ್", "eeroplen", "ērōplēn", "aeroplane"],
  ]),
  lesson("ಐ", "ai", [
    ["ಐದು", "aidu", "aidu", "five"],
    ["ಐನೂರು", "ainuuru", "ainūru", "five hundred"],
    ["ಐಸ್", "ais", "ais", "ice"],
    ["ಐಸ್ ಕ್ರೀಮ್", "ais-kriim", "ais krīm", "ice cream"],
    ["ಐರಾವತ", "airaavata", "airāvata", "Airavata, Indra's elephant"],
  ]),
  lesson("ಒ", "o", [
    ["ಒಂಟೆ", "onte", "oṇṭe", "camel"],
    ["ಒಲೆ", "ole", "ole", "stove"],
    ["ಒಡವೆ", "odave", "oḍave", "jewellery"],
    ["ಒಂದು", "ondu", "ondu", "one"],
    ["ಒಣದ್ರಾಕ್ಷಿ", "onadraakshi", "oṇadrākṣi", "raisins"],
  ]),
  lesson("ಓ", "oo", [
    ["ಓದು", "oodu", "ōdu", "read"],
    ["ಓಟ", "oota", "ōṭa", "running"],
    ["ಓಣಿ", "ooni", "ōṇi", "lane"],
    ["ಓತಿಕೇತ", "ootikeeta", "ōtikēta", "garden lizard"],
    ["ಓಲೆ", "oole", "ōle", "palm leaf for writing"],
  ]),
  lesson(
    "ಔ",
    "au",
    [
      ["ಔಷಧಿ", "aushadhi", "auṣadhi", "medicine"],
      ["ಔತಣ", "autana", "autaṇa", "feast"],
      ["ಔಡಲ", "audala", "auḍala", "castor plant"],
      ["ಸೌತೆಕಾಯಿ", "sautekaayi", "sautekāyi", "cucumber"],
      ["ನೌಕೆ", "nauke", "nauke", "ship"],
    ],
    ["Few words start with ಔ. After a consonant it is written as a sign, ೌ, as in the last two words."],
  ),
];
