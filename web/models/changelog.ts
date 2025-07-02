
export interface ChangeItem {
    type: 'added' | 'fixed' | 'improved' | 'removed';
    description: string;
}

export interface Version {
    version: string;
    date: string;
    changes: ChangeItem[];
}
