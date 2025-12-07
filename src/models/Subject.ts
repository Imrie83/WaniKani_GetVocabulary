export interface SubjectMeaning {
    meaning: string;
    primary: boolean;
    accepted_answer: boolean;
}

export interface SubjectReading {
    type: string;
    primary: boolean;
    reading: string;
    accepted_answer: boolean;
}

export interface SubjectDataContent {
    level: number;
    characters: string;
    meanings: SubjectMeaning[];
    readings: SubjectReading[];
    parts_of_speech: string[];
}

export interface Subject {
    object: string;
    url: string;
    data_updated_at?: string;
    data: SubjectDataContent;
}

export interface Pages {
    next_url: string | null;
    previous_url: string | null;
    per_page: number;
}
