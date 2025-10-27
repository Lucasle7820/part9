export function getErrorMessage(e: unknown): string {
    if (e instanceof Error) return e.message;
    if (typeof e === 'string') return e;
    if (typeof e === 'object' && e !== null && 'message' in e) {
        try { return String((e as any).message); } catch { /* fallthrough */ }
    }
    return 'Unknown error';
}