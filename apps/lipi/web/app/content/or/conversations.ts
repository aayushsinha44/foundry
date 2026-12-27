import { phraseLesson } from "../make";
import type { Lesson } from "../types";

export const conversations: Lesson[] = [
  phraseLesson("sentences", "talk-market", "At the market", [
    ["tomato-price", "ଟମାଟୋ କିଲୋ କେତେ?", "ṭamāṭo kilo kete?", "How much is a kilo of tomatoes?"],
    ["forty-a-kilo", "କିଲୋ ଚାଳିଶ ଟଙ୍କା।", "kilo chāḷiśa ṭaṅkā", "Forty rupees a kilo."],
    ["lower-price", "ଟିକେ କମ କରନ୍ତୁ।", "ṭike kama karantu", "Please lower it a little."],
    ["half-kilo", "ମୋତେ ଅଧା କିଲୋ ଦିଅନ୍ତୁ।", "mote adhā kilo diantu", "Please give me half a kilo."],
    ["what-else", "ଆଉ କ'ଣ ନେବେ?", "āu kaṇa nebe?", "What else will you take?"],
    ["nothing-else", "ଆଉ କିଛି ନାହିଁ।", "āu kichhi nāhim̐", "Nothing else."],
    ["total", "ମୋଟ କେତେ ହେଲା?", "moṭa kete helā?", "How much is it in all?"],
  ], ["ଦିଅନ୍ତୁ is a polite give. The ending -ନ୍ତୁ makes any request polite, so there is no need for a word for please."]),
  phraseLesson("sentences", "talk-travel", "Finding the way", [
    ["bus-stand", "ବସ ଷ୍ଟାଣ୍ଡ କେଉଁଠି?", "basa ṣṭāṇḍa keum̐ṭhi?", "Where is the bus stand?"],
    ["go-straight", "ସିଧା ଯାଆନ୍ତୁ।", "sidhā jāantu", "Go straight."],
    ["turn-right", "ଡାହାଣକୁ ବୁଲନ୍ତୁ।", "ḍāhāṇaku bulantu", "Turn right."],
    ["turn-left", "ବାମକୁ ବୁଲନ୍ତୁ।", "bāmaku bulantu", "Turn left."],
    ["how-far-puri", "ପୁରୀ କେତେ ଦୂର?", "purī kete dūra?", "How far is Puri?"],
    ["bus-to-cuttack", "ଏଇ ବସ କଟକ ଯିବ କି?", "ei basa kaṭaka jiba ki?", "Will this bus go to Cuttack?"],
    ["stop-here", "ଏଠାରେ ରଖନ୍ତୁ।", "eṭhāre rakhantu", "Stop here."],
  ], ["କି at the end turns a sentence into a yes or no question."]),
  phraseLesson("sentences", "talk-family", "Family and home", [
    ["my-mother", "ଏ ମୋ ମାଆ।", "e mo māa", "This is my mother."],
    ["two-brothers", "ମୋର ଦୁଇ ଭାଇ ଅଛନ୍ତି।", "mora dui bhāi achhanti", "I have two brothers."],
    ["where-live", "ଆପଣ କେଉଁଠି ରହନ୍ତି?", "āpaṇa keum̐ṭhi rahanti?", "Where do you live?"],
    ["live-in-bbsr", "ମୁଁ ଭୁବନେଶ୍ୱରରେ ରହେ।", "mum̐ bhubaneśwarare rahe", "I live in Bhubaneswar."],
    ["what-work", "ଆପଣ କ'ଣ କାମ କରନ୍ତି?", "āpaṇa kaṇa kāma karanti?", "What work do you do?"],
    ["teacher", "ମୁଁ ଜଣେ ଶିକ୍ଷକ।", "mum̐ jaṇe śikṣaka", "I am a teacher."],
    ["come-to-our-home", "ଆମ ଘରକୁ ଆସନ୍ତୁ।", "āma gharaku āsantu", "Please come to our home."],
    ["meet-again", "ପୁଣି ଦେଖା ହେବ।", "puṇi dekhā heba", "We will meet again."],
  ], ["Odia has no verb for have. Say of me, two brothers are: ମୋର ଦୁଇ ଭାଇ ଅଛନ୍ତି."]),
  phraseLesson("sentences", "talk-food", "Eating together", [
    ["am-hungry", "ମୋତେ ଭୋକ ଲାଗୁଛି।", "mote bhoka lāguchhi", "I am hungry."],
    ["what-will-eat", "ଆପଣ କ'ଣ ଖାଇବେ?", "āpaṇa kaṇa khāibe?", "What will you eat?"],
    ["no-fish", "ମୁଁ ମାଛ ଖାଏ ନାହିଁ।", "mum̐ māchha khāe nāhim̐", "I do not eat fish."],
    ["more-rice", "ଆଉ ଟିକେ ଭାତ ଦିଅନ୍ତୁ।", "āu ṭike bhāta diantu", "A little more rice, please."],
    ["dalma-good", "ଡାଲମା ବହୁତ ଭଲ ହୋଇଛି।", "ḍālamā bahuta bhala hoichhi", "The dalma is very good."],
    ["am-full", "ମୋ ପେଟ ଭରିଗଲା।", "mo peṭa bharigalā", "I am full."],
  ], ["Hunger comes to you in Odia: ମୋତେ ଭୋକ ଲାଗୁଛି is, word for word, to me hunger is felt. Dalma is lentils cooked with vegetables."]),
];
