export const getConvIdFromSession = (appId: string, appType: string): string | null => {
    if (typeof window === 'undefined') return null;
    try {
        const key = `currentConvId_${appId}_${appType}`;
        return sessionStorage.getItem(key);
    } catch {
        return null;
    }
}



export const setConvIdToSession = (appId: string, appType: string, convId: string | null) => {
    if (typeof window === 'undefined') return;
    try {
        const key = `currentConvId_${appId}_${appType}`;
        if (convId) {
            sessionStorage.setItem(key, convId);
        } else {
            sessionStorage.removeItem(key);
        }
    } catch {
        // Error handling
    }
}