/// <reference types="vite/client" />
import type {
  ExtractProfileFromCvRequest,
  ExtractProfileFromCvResult,
  GenerateOfferDraftRequest,
  GenerateOfferDraftResult,
  ImportedCvFile,
} from './types';

declare global {
  interface Window {
    desktop?: {
      platform: string;
      loadState?: () => Promise<unknown>;
      saveState?: (state: unknown) => Promise<void>;
      generateOfferDraft?: (payload: GenerateOfferDraftRequest) => Promise<GenerateOfferDraftResult>;
      pickCvFile?: () => Promise<ImportedCvFile | null>;
      extractProfileFromCv?: (payload: ExtractProfileFromCvRequest) => Promise<ExtractProfileFromCvResult>;
    };
  }
}

export {};
