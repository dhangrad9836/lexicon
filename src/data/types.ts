export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb';

export interface WordEntry {
  /** Lowercase headword. Must be unique across the whole book. */
  id: string;
  /** Display form of the headword, exactly as it appears in the chapter list. */
  word: string;
  partOfSpeech: PartOfSpeech;
  /** IPA pronunciation, wrapped in slashes, e.g. /əˈfɪnəti/. */
  ipa: string;
  /** Simple respelling with the stressed syllable in CAPITALS. */
  say: string;
  /** One plain-English definition sentence. */
  meaning: string;
  /** One or two sentences: how to use the word + a memory hook. */
  usage: string;
  /**
   * Two natural, everyday example sentences.
   * examples[0] MUST contain the exact headword as a standalone word
   * (case-insensitive) so the quiz can turn it into a fill-in-the-blank.
   */
  examples: [string, string];
  /** Two or three single-word or short-phrase synonyms. */
  synonyms: string[];
  /** One or two antonyms. */
  antonyms: string[];
  /** Related forms, e.g. "affinities (plural)" or "astutely (adverb)". */
  forms: string;
  /** A personal question that invites the learner to use the word. */
  prompt: string;
}

export interface Chapter {
  number: number;
  words: WordEntry[];
}
