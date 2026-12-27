import { numberLesson } from "../make";
import type { Lesson } from "../types";

const DIGITS = "୦୧୨୩୪୫୬୭୮୯";

export const numbers: Lesson[] = [
  numberLesson(DIGITS, "0-5", "0 to 5", [
    [0, "ଶୂନ", "śūna"],
    [1, "ଏକ", "eka"],
    [2, "ଦୁଇ", "dui"],
    [3, "ତିନି", "tini"],
    [4, "ଚାରି", "chāri"],
    [5, "ପାଞ୍ଚ", "pāñcha"],
  ], ["Odia has digits of its own, used on signs, buses and calendars. They work just as 0 to 9 do."]),
  numberLesson(DIGITS, "6-10", "6 to 10", [
    [6, "ଛଅ", "chhaa"],
    [7, "ସାତ", "sāta"],
    [8, "ଆଠ", "āṭha"],
    [9, "ନଅ", "naa"],
    [10, "ଦଶ", "daśa"],
  ]),
  numberLesson(DIGITS, "11-20", "11 to 20", [
    [11, "ଏଗାର", "egāra"],
    [12, "ବାର", "bāra"],
    [13, "ତେର", "tera"],
    [14, "ଚଉଦ", "chauda"],
    [15, "ପନ୍ଦର", "pandara"],
    [16, "ଷୋହଳ", "ṣohaḷa"],
    [17, "ସତର", "satara"],
    [18, "ଅଠର", "aṭhara"],
    [19, "ଊଣେଇଶ", "ūṇeiśa"],
    [20, "କୋଡ଼ିଏ", "koṛie"],
  ]),
  numberLesson(DIGITS, "30-100", "30 to 100, by tens", [
    [30, "ତିରିଶ", "tiriśa"],
    [40, "ଚାଳିଶ", "chāḷiśa"],
    [50, "ପଚାଶ", "pachāśa"],
    [60, "ଷାଠିଏ", "ṣāṭhie"],
    [70, "ସତୁରି", "saturi"],
    [80, "ଅଶୀ", "aśī"],
    [90, "ନବେ", "nabe"],
    [100, "ଶହେ", "śahe"],
  ]),
];
