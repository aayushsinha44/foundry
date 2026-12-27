import { phraseLesson } from "../make";
import type { Lesson } from "../types";

export const tenses: Lesson[] = [
  phraseLesson("grammar", "tense-now", "What is happening now", [
    ["am-eating", "ମୁଁ ଖାଉଛି।", "mum̐ khāuchhi", "I am eating."],
    ["are-going", "ଆମେ ଯାଉଛୁ।", "āme jāuchhu", "We are going."],
    ["are-doing", "ତୁମେ କ'ଣ କରୁଛ?", "tume kaṇa karuchha?", "What are you doing?"],
    ["is-reading", "ସେ ପଢ଼ୁଛି।", "se paṛhuchhi", "She is reading."],
    ["are-playing", "ସେମାନେ ଖେଳୁଛନ୍ତି।", "semāne kheḷuchhanti", "They are playing."],
  ], [
    "For now, put -uchh- between the verb and its ending: ଖା, eat, gives ଖାଉଛି, am eating.",
    "The endings: -i for I, he and she, -u for we, -a for you, -anti for they.",
  ]),
  phraseLesson("grammar", "tense-past", "What happened", [
    ["ate", "ମୁଁ ଖାଇଲି।", "mum̐ khāili", "I ate."],
    ["saw", "ଆମେ ଦେଖିଲୁ।", "āme dekhilu", "We saw."],
    ["said", "ତୁମେ କହିଲ।", "tume kahila", "You said."],
    ["went", "ସେ ଗଲା।", "se galā", "He went."],
    ["came", "ସେମାନେ ଆସିଲେ।", "semāne āsile", "They came."],
  ], [
    "For the past, the verb takes -il-, then the ending: ଖାଇଲି, I ate.",
    "The endings: -i for I, -u for we, -a for you, -ā for he and she, -e for they. ଯିବା, to go, is irregular: ସେ ଗଲା.",
  ]),
  phraseLesson("grammar", "tense-future", "What will happen", [
    ["will-go", "ମୁଁ ଯିବି।", "mum̐ jibi", "I will go."],
    ["will-eat", "ଆମେ ଖାଇବୁ।", "āme khāibu", "We will eat."],
    ["will-do", "ତୁମେ କରିବ।", "tume kariba", "You will do it."],
    ["will-come", "ସେ ଆସିବ।", "se āsiba", "She will come."],
    ["will-read", "ସେମାନେ ପଢ଼ିବେ।", "semāne paṛhibe", "They will read."],
  ], ["For the future, the verb takes -ib-, then the ending: ଖାଇବି, I will eat. Compare ଖାଇଲି, I ate."]),
  phraseLesson("grammar", "saying-no", "Saying no", [
    ["will-not-go", "ମୁଁ ଯିବି ନାହିଁ।", "mum̐ jibi nāhim̐", "I will not go."],
    ["did-not-come", "ସେ ଆସିଲା ନାହିଁ।", "se āsilā nāhim̐", "He did not come."],
    ["no-water-here", "ଏଠାରେ ପାଣି ନାହିଁ।", "eṭhāre pāṇi nāhim̐", "There is no water here."],
    ["not-needed", "ମୋର ଦରକାର ନାହିଁ।", "mora darakāra nāhim̐", "I do not need it."],
    ["not-good", "ଏଇଟା ଭଲ ନୁହେଁ।", "eiṭā bhala nuhem̐", "This is not good."],
  ], ["ନାହିଁ goes after the verb, and also means there is none. To say that something is not so, use ନୁହେଁ."]),
  phraseLesson("grammar", "where-endings", "In, to, from and of", [
    ["at-home", "ମୁଁ ଘରେ ଅଛି।", "mum̐ ghare achhi", "I am at home."],
    ["to-market", "ମୁଁ ବଜାରକୁ ଯାଉଛି।", "mum̐ bajāraku jāuchhi", "I am going to the market."],
    ["from-cuttack", "ସେ କଟକରୁ ଆସିଲା।", "se kaṭakaru āsilā", "He came from Cuttack."],
    ["rams-book", "ଏହା ରାମର ବହି।", "ehā rāmara bahi", "This is Ram's book."],
    ["on-table", "ବହି ଟେବୁଲ ଉପରେ ଅଛି।", "bahi ṭebula upare achhi", "The book is on the table."],
  ], ["English puts small words before the noun. Odia puts endings after it: -ରେ in or at, -କୁ to, -ରୁ from, -ର of."]),
];
