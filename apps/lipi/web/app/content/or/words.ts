import { wordLesson } from "../make";
import type { Lesson } from "../types";

/** Few words start with some vowels. Others then show the vowel's sign, after a consonant. */
const few = (letter: string, sign: string, start: string) => [
  `Few everyday words start with ${letter}. After a consonant it is written as a sign, ${sign}, as in ${start}.`,
];

export const words: Lesson[] = [
  wordLesson("ଅ", "a", [
    ["ଅଣ୍ଡା", "anda", "aṇḍā", "egg"],
    ["ଅଙ୍ଗୁର", "angura", "aṅgura", "grapes"],
    ["ଅଦା", "ada", "adā", "ginger"],
    ["ଅଟା", "ata", "aṭā", "wheat flour"],
    ["ଅମୃତଭଣ୍ଡା", "amrutabhanda", "amṛutabhaṇḍā", "papaya"],
  ]),
  wordLesson("ଆ", "aa", [
    ["ଆମ୍ବ", "aamba", "āmba", "mango"],
    ["ଆଖି", "aakhi", "ākhi", "eye"],
    ["ଆଖୁ", "aakhu", "ākhu", "sugarcane"],
    ["ଆକାଶ", "aakaasha", "ākāśa", "sky"],
    ["ଆଳୁ", "aalu", "āḷu", "potato"],
  ]),
  wordLesson("ଇ", "i", [
    ["ଇଟା", "ita", "iṭā", "brick"],
    ["ଇଲିଶି", "ilishi", "iliśi", "hilsa fish"],
    ["ଇଡ଼ଲି", "idli", "iṛali", "idli"],
    ["ଇନ୍ଦ୍ରଧନୁ", "indradhanu", "indradhanu", "rainbow"],
    ["ଇସ୍ତ୍ରୀ", "istri", "istrī", "iron (for clothes)"],
  ]),
  wordLesson(
    "ଈ",
    "ii",
    [
      ["ଈଗଲ", "iigala", "īgala", "eagle"],
      ["ନଦୀ", "nadii", "nadī", "river"],
      ["ପକ୍ଷୀ", "pakshii", "pakṣī", "bird"],
      ["ହାତୀ", "haatii", "hātī", "elephant"],
      ["ଶାଢ଼ୀ", "shaadhii", "śāṛhī", "sari"],
    ],
    few("ଈ", "ୀ", "ନଦୀ"),
  ),
  wordLesson("ଉ", "u", [
    ["ଉଡ଼ାଜାହାଜ", "udajahaja", "uṛājāhāja", "aeroplane"],
    ["ଉଦ୍ୟାନ", "udyana", "udyāna", "garden"],
    ["ଉଇ", "ui", "ui", "termite"],
    ["ଉପହାର", "upahara", "upahāra", "gift"],
    ["ଉଲ", "ula", "ula", "wool"],
  ]),
  wordLesson(
    "ଊ",
    "uu",
    [
      ["ଊଷା", "uusha", "ūṣā", "dawn"],
      ["ସୂର୍ଯ୍ୟ", "suurjya", "sūrjya", "sun"],
      ["ମୂଳା", "muula", "mūḷā", "radish"],
      ["ମୟୂର", "mayuura", "mayūra", "peacock"],
      ["ମୂଷା", "muusha", "mūṣā", "mouse"],
    ],
    few("ଊ", "ୂ", "ମୂଳା"),
  ),
  wordLesson(
    "ଋ",
    "ru",
    [
      ["ଋଷି", "rushi", "ṛuṣi", "sage"],
      ["ଋତୁ", "rutu", "ṛutu", "season"],
      ["କୃଷି", "krushi", "kṛuṣi", "farming"],
      ["ବୃତ୍ତ", "brutta", "bṛutta", "circle"],
      ["ପୃଥିବୀ", "pruthibi", "pṛuthibī", "Earth"],
    ],
    few("ଋ", "ୃ", "କୃଷି"),
  ),
  wordLesson(
    "ଏ",
    "e",
    [
      ["ଏକ", "eka", "eka", "one"],
      ["ଏଣ୍ଡୁଅ", "endua", "eṇḍua", "garden lizard"],
      ["ଛେଳି", "chheli", "chheḷi", "goat"],
      ["ପେଚା", "pecha", "pechā", "owl"],
      ["ମେଘ", "megha", "megha", "cloud"],
    ],
    few("ଏ", "େ", "ମେଘ"),
  ),
  wordLesson(
    "ଐ",
    "ai",
    [
      ["ଐରାବତ", "airabata", "airābata", "Airavata, Indra's elephant"],
      ["ତୈଳ", "taila", "taiḷa", "oil"],
      ["ସୈନିକ", "sainika", "sainika", "soldier"],
      ["ସୈକତ", "saikata", "saikata", "beach"],
      ["ଶୈଳ", "shaila", "śaiḷa", "mountain"],
    ],
    few("ଐ", "ୈ", "ତୈଳ"),
  ),
  wordLesson("ଓ", "o", [
    ["ଓଟ", "ota", "oṭa", "camel"],
    ["ଓଠ", "otha", "oṭha", "lips"],
    ["ଓଉ", "ou", "ou", "elephant apple"],
    ["ଓଡ଼ିଶୀ", "odishi", "oṛiśī", "Odissi dance"],
    ["ଓହଳ", "ohala", "ohaḷa", "hanging roots of a banyan"],
  ]),
  wordLesson(
    "ଔ",
    "au",
    [
      ["ଔଷଧ", "aushadha", "auṣadha", "medicine"],
      ["ନୌକା", "nauka", "naukā", "boat"],
      ["ଚୌକି", "chauki", "chauki", "chair"],
      ["ସୌରଜଗତ", "saurajagata", "saurajagata", "solar system"],
      ["ଲୌହ", "lauha", "lauha", "iron (metal)"],
    ],
    few("ଔ", "ୌ", "ନୌକା"),
  ),
];
