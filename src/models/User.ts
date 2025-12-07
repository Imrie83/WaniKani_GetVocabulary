export interface UserData {
    username: string;
    level: number;
    profile_url: string;
    started_at: string;
    subscription: {
        active: boolean;
        type: string;
        max_level_granted: number;
        period_ends_at: string | null;
    }
}
