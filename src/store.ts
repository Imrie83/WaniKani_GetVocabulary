import { create } from 'zustand'
import axios from 'axios'
import { Subject, Pages } from './models/Subject'
import { UserData } from './models/User'
import { CustomWordData } from './models/CustomData'
import { parseLevelString, transformToCustomData } from './utils';
import { client, fetchSubjectsData } from './services/api';

interface UserState {
    userData: UserData | null;
    subjectsData: Subject[] | null;
    customData: CustomWordData;
    subjectsPages: Pages | null;
    loading: boolean;
    error: string | null;
    // Config
    limit: number;
    levelInput: string;
    selectedPos: string;
    abortController: AbortController | null;
    setLimit: (n: number) => void;
    setLevelInput: (s: string) => void;
    setSelectedPos: (s: string) => void;
    // Actions
    fetchUserData: () => Promise<void>;
    fetchSubjects: () => Promise<void>;
    fetchNextSubjects: () => Promise<void>;
}

const initAbortController = (get: () => UserState) => {
    const { abortController } = get();
    if (abortController) {
        abortController.abort();
    }
    return new AbortController();
};

export const useStore = create<UserState>((set, get) => ({
    userData: null,
    subjectsData: null,
    customData: { verbs: [], adjectives: [] },
    subjectsPages: null,
    loading: false,
    error: null,
    // Config initialization
    limit: 20,
    levelInput: '1-10', // Default
    selectedPos: 'All',
    abortController: null,
    setLimit: (limit: number) => set({ limit }),
    setLevelInput: (levelInput: string) => set({ levelInput }),
    setSelectedPos: (selectedPos: string) => set({ selectedPos }),

    fetchUserData: async () => {
        set({ loading: true, error: null });
        try {
            const response = await client.get('/user');
            set({ userData: response.data.data });
        } catch (error: any) {
            set({ error: error.message || 'Failed to fetch user data' });
        } finally {
            set({ loading: false });
        }
    },
    fetchSubjects: async () => {
        const newController = initAbortController(get);

        set({ loading: true, error: null, subjectsData: null, subjectsPages: null, abortController: newController, customData: { verbs: [], adjectives: [] } });
        const { limit, levelInput, selectedPos } = get();

        let params: any = { types: 'vocabulary' };
        const levels = parseLevelString(levelInput);
        if (levels) {
            params.levels = levels;
        }

        try {
            const { data, pages } = await fetchSubjectsData('/subjects', params, newController.signal, selectedPos, limit);

            // Initial transform of the first batch
            const newCustomData = transformToCustomData(data);

            set({
                subjectsData: data,
                customData: newCustomData,
                subjectsPages: pages,
                abortController: null,
                loading: false
            });
        } catch (error: any) {
            if (axios.isCancel(error)) {
                console.log('Request canceled', error.message);
                return;
            }
            set({ error: error.message || 'Failed to fetch subjects', abortController: null, loading: false });
        }
    },
    fetchNextSubjects: async () => {
        const { subjectsPages, subjectsData, customData, limit, selectedPos } = get();
        if (!subjectsPages?.next_url) return;

        // If we already reached the limit, don't fetch more
        if ((subjectsData?.length || 0) >= limit) return;

        const newController = initAbortController(get);

        set({ loading: true, error: null, abortController: newController });
        try {
            // Calculate remaining space
            const currentLength = subjectsData?.length || 0;
            const remaining = limit - currentLength;

            const { data, pages } = await fetchSubjectsData(subjectsPages.next_url, {}, newController.signal, selectedPos, remaining);

            // Transform ONLY the new data
            const newDataCustom = transformToCustomData(data);

            const combinedData = [...(subjectsData || []), ...data];

            // Merge new custom data with existing custom data
            const combinedCustomData: CustomWordData = {
                verbs: [...customData.verbs, ...newDataCustom.verbs],
                adjectives: [...customData.adjectives, ...newDataCustom.adjectives]
            };

            set({
                subjectsData: combinedData,
                customData: combinedCustomData,
                subjectsPages: pages,
                abortController: null,
                loading: false
            });
        } catch (error: any) {
            if (axios.isCancel(error)) {
                console.log('Request canceled', error.message);
                return;
            }
            set({ error: error.message || 'Failed to fetch next subjects', abortController: null, loading: false });
        }
    }
}))
