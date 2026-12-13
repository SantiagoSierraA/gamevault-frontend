import type { Metadata } from "next";
import { Suspense } from "react";
import { GameGridSkeleton } from "@/components/catalog/GameCard";
import { CatalogView } from "./catalog-view";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Explora, busca y filtra los videojuegos de GameVault UCN.",
};

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <GameGridSkeleton />
        </div>
      }
    >
      <CatalogView />
    </Suspense>
  );
}
