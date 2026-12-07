"use client";

import { useResource } from "@/hooks/use-resource";
import { getServices } from "@/services";
import type { AdminUserQuery, PopularityQuery } from "@/types/admin";

export interface AdminDashboardData {
  games: number;
  categories: number;
  users: number;
  suspended: number;
  topPurchased: { title: string; count: number }[];
  topWishlisted: { title: string; count: number }[];
}

/** Los totales salen del `total` de cada respuesta: no se calcula nada en el cliente. */
export function useAdminDashboard() {
  return useResource("admin:dashboard", async (signal): Promise<AdminDashboardData> => {
    const admin = getServices().admin;
    const [games, categories, users, suspended, popularity] = await Promise.all([
      admin.listGames({ q: "", page: 1, size: 1 }, signal),
      admin.listCategories(signal),
      admin.listUsers({ page: 1, size: 1 }, signal),
      admin.listUsers({ page: 1, size: 1, isSuspended: true }, signal),
      admin.getPopularity({ from: null, to: null, limit: 3 }, signal),
    ]);
    return {
      games: games.total,
      categories: categories.filter((category) => !category.deletedAt).length,
      users: users.total,
      suspended: suspended.total,
      topPurchased: popularity.topPurchased,
      topWishlisted: popularity.topWishlisted,
    };
  });
}

/** `version` se cambia tras eliminar o restaurar para volver a pedir la página. */
export function useAdminGames(q: string, page: number, size: number, version: number) {
  return useResource(`admin:games:${q}:${page}:${size}:${version}`, (signal) =>
    getServices().admin.listGames({ q, page, size }, signal),
  );
}

export function useAdminGame(id: number | null, version: number) {
  return useResource(id ? `admin:game:${id}:${version}` : null, (signal) =>
    getServices().admin.getGame(id as number, signal),
  );
}

export function useAdminCategories(version = 0) {
  return useResource(`admin:categories:${version}`, (signal) => getServices().admin.listCategories(signal));
}

export function useAdminUsers(query: AdminUserQuery, version: number) {
  const { page, size, role, isSuspended } = query;
  return useResource(`admin:users:${page}:${size}:${role ?? ""}:${isSuspended ?? ""}:${version}`, (signal) =>
    getServices().admin.listUsers({ page, size, role, isSuspended }, signal),
  );
}

export function useAdminPopularity({ from, to, limit }: PopularityQuery) {
  return useResource(`admin:popularity:${from ?? ""}:${to ?? ""}:${limit}`, (signal) =>
    getServices().admin.getPopularity({ from, to, limit }, signal),
  );
}
