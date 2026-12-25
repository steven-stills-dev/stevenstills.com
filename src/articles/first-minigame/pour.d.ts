export interface Glass { width: number; line: number; level: number; miss: number; hit: boolean; done: boolean }
export function pour(glass: Glass, held: boolean, seconds: number): void;
