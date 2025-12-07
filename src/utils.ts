import { Subject, SubjectMeaning } from './models/Subject';
import { CustomWordData } from './models/CustomData';
import {
    POS_GODAN,
    POS_ICHIDAN,
    POS_SURU,
    POS_VERBAL_NOUN,
    POS_ADVERB,
    POS_I_ADJ,
    POS_NA_ADJ,
    POS_VERB,
    POS_ADJECTIVE
} from './constants';

export const parseLevelString = (s: string): string => {
    const levels = new Set<number>();
    const parts = s.split(',').map(p => p.trim()).filter(p => p);

    for (const part of parts) {
        if (part.includes('-')) {
            const [start, end] = part.split('-').map(n => parseInt(n, 10));
            if (!isNaN(start) && !isNaN(end)) {
                for (let i = start; i <= end; i++) {
                    levels.add(i);
                }
            }
        } else {
            const num = parseInt(part, 10);
            if (!isNaN(num)) {
                levels.add(num);
            }
        }
    }

    return Array.from(levels).sort((a, b) => a - b).join(',');
};

export const createSubjectFilter = (category: string) => (s: Subject) => {
    const posList = s.data.parts_of_speech;
    if (!posList || posList.length === 0) return false;

    switch (category) {
        case 'Verb':
            return posList.some(pos => pos.includes(POS_GODAN) || pos.includes(POS_ICHIDAN));
        case 'Adjective':
            return posList.some(pos => pos.includes(POS_I_ADJ) || pos.includes(POS_NA_ADJ));
        case 'Adverb':
            return posList.some(pos => pos.includes(POS_ADVERB));
        default:
            return posList.some(pos =>
                pos.includes(POS_GODAN) ||
                pos.includes(POS_ICHIDAN) ||
                pos.includes(POS_I_ADJ) ||
                pos.includes(POS_NA_ADJ) ||
                pos.includes(POS_ADVERB)
            );
    }
};

export const mapToSubject = (raw: any): Subject => ({
    object: raw.object,
    url: raw.url,
    data_updated_at: raw.data_updated_at,
    data: {
        level: raw.data.level,
        characters: raw.data.characters || raw.data.slug,
        meanings: raw.data.meanings.filter((m: SubjectMeaning) => m.primary).map((m: any) => ({
            meaning: m.meaning,
            primary: m.primary,
            accepted_answer: m.accepted_answer
        })),
        readings: raw.data.readings?.filter((r: any) => r.primary).map((r: any) => ({
            type: r.type,
            primary: r.primary,
            reading: r.reading,
            accepted_answer: r.accepted_answer
        })),
        parts_of_speech: raw.data.parts_of_speech
    }
});

export const filterWithLimit = <T>(array: T[], predicate: (item: T) => boolean, limit: number): T[] => {
    const result: T[] = [];
    for (const item of array) {
        if (predicate(item)) {
            result.push(item);
            if (result.length >= limit) {
                break;
            }
        }
    }
    return result;
};

export const transformToCustomData = (subjects: Subject[]): CustomWordData => {
    const result: CustomWordData = {
        verbs: [],
        adjectives: []
    };

    subjects.forEach(subject => {
        const { characters, parts_of_speech, meanings, readings } = subject.data;
        const mainReading = readings?.find(r => r.primary)?.reading || readings?.[0]?.reading || '';
        const mainEng = meanings?.find(m => m.primary)?.meaning || meanings?.[0]?.meaning || '';

        // Map Verbs
        if (parts_of_speech.some(p => p.includes(POS_VERB) && !p.includes(POS_VERBAL_NOUN) && !p.includes(POS_ADVERB))) {
            let type = 'other';
            let group: string | undefined = undefined;

            if (parts_of_speech.some(p => p.includes(POS_GODAN))) type = 'u';
            else if (parts_of_speech.some(p => p.includes(POS_ICHIDAN))) type = 'ru';
            else if (parts_of_speech.some(p => p.includes(POS_SURU))) {
                type = 'irv';
                group = 'suru';
            }

            // Heuristic for 'iku'
            if (characters === '行く' && mainReading === 'いく') {
                type = 'irv';
                group = 'iku';
            }
            // Heuristic for 'kuru'
            if (characters === '来る') {
                type = 'irv';
            }

            result.verbs.push({
                kanji: characters,
                reading: mainReading,
                type,
                eng: mainEng,
                group
            });
        }

        // Map Adjectives
        if (parts_of_speech.some(p => p.includes(POS_ADJECTIVE))) {
            let type = 'other';
            if (parts_of_speech.some(p => p.includes(POS_I_ADJ))) type = 'i';
            else if (parts_of_speech.some(p => p.includes(POS_NA_ADJ))) type = 'na';

            if (characters === 'いい') type = 'ira';

            result.adjectives.push({
                kanji: characters,
                reading: mainReading,
                type,
                eng: mainEng
            });
        }
    });
    console.log("conjugation App formated result:", result);
    return result;
};
