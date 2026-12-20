declare module 'speech-rule-engine' {
  export interface SreSetupOptions {
    domain?: string;
    style?: string;
    locale?: string;
    modality?: string;
    json?: string;
    mode?: 'sync' | 'async' | 'http';
    custom?: (locale: string) => Promise<string | Record<string, unknown>>;
    [key: string]: unknown;
  }

  export function setupEngine(options?: SreSetupOptions): Promise<void>;
  export function engineReady(): Promise<void>;
  export function resetEngine(): void;
  export function toSpeech(expr: string): string;
  export function toSemantic(expr: string): Element;
  export function toDescription(expr: string): string;
  export const version: string;

  const SRE: {
    setupEngine: typeof setupEngine;
    engineReady: typeof engineReady;
    resetEngine: typeof resetEngine;
    toSpeech: typeof toSpeech;
    toSemantic: typeof toSemantic;
    toDescription: typeof toDescription;
    version: string;
  };
  export default SRE;
}
