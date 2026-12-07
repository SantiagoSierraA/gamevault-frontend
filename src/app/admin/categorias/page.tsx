import type { Metadata } from "next";
import { CategoriesView } from "./categories-view";

export const metadata: Metadata = { title: "Categorías · Administración" };

export default function AdminCategoriesPage() {
  return <CategoriesView />;
}
