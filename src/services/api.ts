import axios from 'axios';
import { Subject } from '../models/Subject';
import { mapToSubject, createSubjectFilter, filterWithLimit } from '../utils';

const API_KEY = import.meta.env.VITE_WANIKANI_API_KEY;
const BASE_URL = 'https://api.wanikani.com/v2';

export const client = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Wanikani-Revision': '20170710'
    }
});

export const fetchSubjectsData = async (
    url: string,
    params: any,
    signal: AbortSignal,
    selectedPos: string,
    limit: number
) => {
    const response = await client.get(url, { params, signal });
    let rawData = response.data.data;

    const filterFn = createSubjectFilter(selectedPos);
    rawData = filterWithLimit(rawData, filterFn, limit);

    const data: Subject[] = rawData.map(mapToSubject);

    return {
        data,
        pages: response.data.pages
    };
};
