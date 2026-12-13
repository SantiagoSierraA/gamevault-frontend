"use client";

import { useResource } from "@/hooks/use-resource";
import { useSession } from "@/hooks/use-session";
import { getServices } from "@/services";

/** La clave lleva la cuenta: otra sesión vuelve a pedirla. */
export function useLibrary() {
  const { user } = useSession();
  return useResource(user ? `library:${user.id}` : null, (signal) => getServices().library.getLibrary(signal));
}
