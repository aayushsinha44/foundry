/** One thing to learn: a letter, a word or a sentence. Its sound and photo are files named after `id`, see media.ts. */
export type Item = {
  /** Unique in its language, as it names the files. */
  id: string;
  /** In the language's own script. */
  text: string;
  /** How it sounds, in Latin letters. */
  roman: string;
  /** In English. A letter has a hint for its sound instead. */
  meaning: string;
  /** The id of a letter that sounds the same, so that a quiz never asks to tell them apart. */
  twin?: string;
};

export type LessonKind = "letters" | "words" | "sentences" | "grammar";

export type Lesson = {
  /** Unique in its language. In the address and in saved progress, so it never changes. */
  id: string;
  title: string;
  kind: LessonKind;
  /** What to know before starting, a paragraph each. */
  notes?: string[];
  items: Item[];
};

/** Lessons of one kind, under a heading. */
export type Unit = { title: string; text: string; lessons: Lesson[] };

export type StageId = "seedling" | "sapling" | "banyan";

export type Language = {
  /** Its ISO 639 code, for addresses, files and the `lang` attribute. */
  code: string;
  name: string;
  /** Its name in its own script. */
  nativeName: string;
  /** The letter that stands for it on its tile. */
  letter: string;
  /** What each stage has so far. A stage without units is still to come. */
  units: Partial<Record<StageId, Unit[]>>;
};
