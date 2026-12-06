import type { Metadata } from "next";
import { LibraryView } from "./library-view";

export const metadata: Metadata = { title: "Mi biblioteca" };

export default function LibraryPage() {
  return <LibraryView />;
}
