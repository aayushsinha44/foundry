import { phraseLesson } from "../make";
import type { Lesson } from "../types";

export const time: Lesson[] = [
  phraseLesson("sentences", "time-days", "Days of the week", [
    ["monday", "ସୋମବାର", "somabāra", "Monday"],
    ["tuesday", "ମଙ୍ଗଳବାର", "maṅgaḷabāra", "Tuesday"],
    ["wednesday", "ବୁଧବାର", "budhabāra", "Wednesday"],
    ["thursday", "ଗୁରୁବାର", "gurubāra", "Thursday"],
    ["friday", "ଶୁକ୍ରବାର", "śukrabāra", "Friday"],
    ["saturday", "ଶନିବାର", "śanibāra", "Saturday"],
    ["sunday", "ରବିବାର", "rabibāra", "Sunday"],
  ], ["ବାର means day. The names come from the moon, the planets and the sun."]),
  phraseLesson("sentences", "time-words", "Today, tomorrow, morning, night", [
    ["now", "ଏବେ", "ebe", "now"],
    ["today", "ଆଜି", "āji", "today"],
    ["yesterday", "ଗତକାଲି", "gatakāli", "yesterday"],
    ["tomorrow", "ଆସନ୍ତାକାଲି", "āsantākāli", "tomorrow"],
    ["morning", "ସକାଳ", "sakāḷa", "morning"],
    ["noon", "ଖରାବେଳ", "kharābeḷa", "midday"],
    ["evening", "ସନ୍ଧ୍ୟା", "sandhyā", "evening"],
    ["night", "ରାତି", "rāti", "night"],
  ], ["କାଲି alone can be yesterday or tomorrow. The verb tells which."]),
  phraseLesson("sentences", "question-words", "Question words", [
    ["who", "କିଏ?", "kie?", "Who?"],
    ["what", "କ'ଣ?", "kaṇa?", "What?"],
    ["where", "କେଉଁଠି?", "keum̐ṭhi?", "Where?"],
    ["when", "କେବେ?", "kebe?", "When?"],
    ["why", "କାହିଁକି?", "kāhim̐ki?", "Why?"],
    ["how", "କେମିତି?", "kemiti?", "How?"],
    ["how-many", "କେତେ?", "kete?", "How much or how many?"],
  ], ["Most of them start with କ, as English ones start with wh."]),
];
