import { numberLesson } from "../make";
import type { Lesson } from "../types";

const DIGITS = "೦೧೨೩೪೫೬೭೮೯";

export const numbers: Lesson[] = [
  numberLesson(DIGITS, "0-5", "0 to 5", [
    [0, "ಸೊನ್ನೆ", "sonne"],
    [1, "ಒಂದು", "ondu"],
    [2, "ಎರಡು", "eraḍu"],
    [3, "ಮೂರು", "mūru"],
    [4, "ನಾಲ್ಕು", "nālku"],
    [5, "ಐದು", "aidu"],
  ], ["Kannada has digits of its own, used on signs, buses and calendars. They work just as 0 to 9 do."]),
  numberLesson(DIGITS, "6-10", "6 to 10", [
    [6, "ಆರು", "āru"],
    [7, "ಏಳು", "ēḷu"],
    [8, "ಎಂಟು", "eṇṭu"],
    [9, "ಒಂಬತ್ತು", "ombattu"],
    [10, "ಹತ್ತು", "hattu"],
  ]),
  numberLesson(DIGITS, "11-20", "11 to 20", [
    [11, "ಹನ್ನೊಂದು", "hannondu"],
    [12, "ಹನ್ನೆರಡು", "hanneraḍu"],
    [13, "ಹದಿಮೂರು", "hadimūru"],
    [14, "ಹದಿನಾಲ್ಕು", "hadinālku"],
    [15, "ಹದಿನೈದು", "hadinaidu"],
    [16, "ಹದಿನಾರು", "hadināru"],
    [17, "ಹದಿನೇಳು", "hadinēḷu"],
    [18, "ಹದಿನೆಂಟು", "hadineṇṭu"],
    [19, "ಹತ್ತೊಂಬತ್ತು", "hattombattu"],
    [20, "ಇಪ್ಪತ್ತು", "ippattu"],
  ], ["From 13 to 18, hadi- is ten, with the small number after it."]),
  numberLesson(DIGITS, "30-100", "30 to 100, by tens", [
    [30, "ಮೂವತ್ತು", "mūvattu"],
    [40, "ನಲವತ್ತು", "nalavattu"],
    [50, "ಐವತ್ತು", "aivattu"],
    [60, "ಅರವತ್ತು", "aravattu"],
    [70, "ಎಪ್ಪತ್ತು", "eppattu"],
    [80, "ಎಂಬತ್ತು", "embattu"],
    [90, "ತೊಂಬತ್ತು", "tombattu"],
    [100, "ನೂರು", "nūru"],
  ], ["The tens end in -vattu or -attu, from hattu, ten."]),
];
