import type { LibraryItem } from "@/types/library";

export interface LibraryService {
  getLibrary(signal?: AbortSignal): Promise<LibraryItem[]>;
}
