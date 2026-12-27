import { phraseLesson } from "../make";
import type { Lesson } from "../types";

export const register: Lesson[] = [
  phraseLesson("grammar", "three-yous", "Three ways to say you", [
    ["you-close-go", "ତୁ କୁଆଡ଼େ ଯାଉଛୁ?", "tu kuāṛe jāuchhu?", "Where are you going? (to a close friend)"],
    ["you-equal-go", "ତୁମେ କୁଆଡ଼େ ଯାଉଛ?", "tume kuāṛe jāuchha?", "Where are you going? (to an equal)"],
    ["you-polite-go", "ଆପଣ କୁଆଡ଼େ ଯାଉଛନ୍ତି?", "āpaṇa kuāṛe jāuchhanti?", "Where are you going? (politely)"],
    ["you-close-sit", "ତୁ ଏଠି ବସ୍।", "tu eṭhi bas", "Sit here. (to a close friend)"],
    ["you-equal-sit", "ତୁମେ ଏଠି ବସ।", "tume eṭhi basa", "Sit here. (to an equal)"],
    ["you-polite-sit", "ଆପଣ ଏଠି ବସନ୍ତୁ।", "āpaṇa eṭhi basantu", "Sit here. (politely)"],
  ], [
    "ତୁ is for close friends, younger family and children, and rude to anyone else. ତୁମେ is for equals. ଆପଣ is for elders and people you do not know.",
    "The verb changes with each. When unsure, use ଆପଣ.",
  ]),
  phraseLesson("sentences", "written-spoken", "Written and spoken words", [
    ["written-water", "ଜଳ", "jaḷa", "water, in writing"],
    ["spoken-water", "ପାଣି", "pāṇi", "water, in speech"],
    ["written-house", "ଗୃହ", "gṛuha", "house, in writing"],
    ["spoken-house", "ଘର", "ghara", "house, in speech"],
    ["written-tree", "ବୃକ୍ଷ", "bṛukṣa", "tree, in writing"],
    ["spoken-tree", "ଗଛ", "gachha", "tree, in speech"],
    ["written-book", "ପୁସ୍ତକ", "pustaka", "book, in writing"],
    ["spoken-book", "ବହି", "bahi", "book, in speech"],
  ], ["Books, news and speeches prefer words from Sanskrit. At home people use shorter ones. Know both, and speak the second."]),
  phraseLesson("sentences", "public-signs", "Signs and notices", [
    ["sign-welcome", "ସ୍ୱାଗତ", "swāgata", "Welcome"],
    ["sign-no-entry", "ପ୍ରବେଶ ନିଷେଧ", "prabeśa niṣedha", "No entry"],
    ["sign-no-smoking", "ଧୂମପାନ ନିଷେଧ", "dhūmapāna niṣedha", "No smoking"],
    ["sign-caution", "ସାବଧାନ", "sābadhāna", "Caution"],
    ["sign-wait", "ଦୟାକରି ଏଠାରେ ଅପେକ୍ଷା କରନ୍ତୁ।", "dayākari eṭhāre apekṣā karantu", "Please wait here."],
    ["sign-women", "ମହିଳାଙ୍କ ପାଇଁ ସଂରକ୍ଷିତ", "mahiḷāṅka pāim̐ saṁrakṣita", "Reserved for women"],
  ], ["What you will read on doors, buses and in offices. This is formal Odia, and few people talk this way."]),
];
