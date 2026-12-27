import { phraseLesson } from "../make";
import type { Lesson } from "../types";

export const sayings: Lesson[] = [
  phraseLesson("sentences", "idioms", "Idioms", [
    ["idiom-nose", "ନାକ କଟିବା", "nāka kaṭibā", "To be disgraced (the nose is cut)"],
    ["idiom-ear", "କାନ ଡେରିବା", "kāna ḍeribā", "To listen closely (to lend an ear)"],
    ["idiom-hands", "ହାତ ଟେକି ଦେବା", "hāta ṭeki debā", "To give up (to raise the hands)"],
    ["idiom-head", "ମୁଣ୍ଡ ଗରମ ହେବା", "muṇḍa garama hebā", "To get angry (the head gets hot)"],
    ["idiom-dust", "ଆଖିରେ ଧୂଳି ଦେବା", "ākhire dhūḷi debā", "To deceive (to put dust in the eyes)"],
    ["idiom-fig", "ଡିମିରି ଫୁଲ", "ḍimiri phula", "Something never seen (a fig's flower)"],
    ["idiom-stick", "ଅନ୍ଧର ଲଉଡ଼ି", "andhara lauṛi", "One's only support (a blind person's stick)"],
    ["idiom-frog", "କୂପମଣ୍ଡୁକ", "kūpamaṇḍuka", "Someone who knows little of the world (a frog in a well)"],
  ], ["Many are about the body. In brackets is what the words say."]),
  phraseLesson("sentences", "proverbs", "Proverbs", [
    ["proverb-learning", "ଅଳ୍ପ ବିଦ୍ୟା ଭୟଙ୍କରୀ।", "aḷpa bidyā bhayaṅkarī", "A little learning is a dangerous thing."],
    ["proverb-deed", "ଯେମିତି କର୍ମ ସେମିତି ଫଳ।", "jemiti karma semiti phaḷa", "As the deed, so the fruit."],
    ["proverb-unity", "ଏକତା ହିଁ ବଳ।", "ekatā him̐ baḷa", "Unity is strength."],
    ["proverb-hills", "ଦୂର ପର୍ବତ ସୁନ୍ଦର।", "dūra parbata sundara", "Distant hills look beautiful."],
    ["proverb-water", "ଧୀର ପାଣି ପଥର କାଟେ।", "dhīra pāṇi pathara kāṭe", "Slow water cuts stone."],
    ["proverb-self", "ଆପେ ବଞ୍ଚିଲେ ବାପର ନାଁ।", "āpe bañchile bāpara nām̐", "Save yourself first, then your father's name."],
  ]),
];
