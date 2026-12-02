import type { ClassificationResult } from "@api/__generated__/types";

export interface GenreNoticeProps {
  classification: ClassificationResult;
}

export interface SearchFailureProps {
  error: unknown;
  onRetry: () => void;
}
