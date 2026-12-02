import type { Metadata } from "next";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = { title: "Lista de deseados" };

export default function WishlistPage() {
  return <WishlistView />;
}
