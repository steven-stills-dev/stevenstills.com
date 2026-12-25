export interface World<F> { paused: boolean; controls: boolean; bag: F[]; save(): void }
export function goFishing<F>(world: World<F>, openLake: () => { result: Promise<F | null>; close(): Promise<void> | void }): Promise<void>;
