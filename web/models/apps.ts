export type AppExtraInfo = {
    /**
     * 应用列表
     */
    opening_statement ?: string;
    suggested_questions ?:string[]
    deepthinking_enabled ?: boolean;
    websearch_enabled ?: boolean;
    upload_enabled ?: boolean;
    upload_max_size ?: number;
    upload_max_flies ?: number;
    upload_accepted_types ?: string;
}


/**
 * 每个app
 */
export type App = {
    author: string;
    description?: null | string;
    icon: string;
    id: string;
    index?: number;
    mode: string;
    name: string;
    tags: string[];
    extraInfo ?: AppExtraInfo;
    [property: string]: any;
}

export type SimpleApp = {
    id: string;
    name: string;
    author: string;
    icon: string;
    description: string;
    tags: string[];
    mode: string;
    index?: number;
    [property: string]: any;
}
