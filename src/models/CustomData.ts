export interface CustomVerb {
    kanji: string;
    reading: string;
    type: string; // 'irv' | 'ru' | 'u' | 'other'
    eng: string;
    group?: string; // e.g. 'iku', 'suru'
}

export interface CustomAdjective {
    kanji: string;
    reading: string;
    type: string; // 'ira' | 'i' | 'na' | 'other'
    eng: string;
    altOkurigana?: string[];
}

export interface CustomWordData {
    verbs: CustomVerb[];
    adjectives: CustomAdjective[];
}
