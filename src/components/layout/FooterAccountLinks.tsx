"use client";

import Link from "next/link";
import { useSession } from "@/hooks/use-session";

const LINK = "text-fog-300 hover:text-fog-50";

/** El pie es estático; solo esta parte cambia según la sesión. */
export function FooterAccountLinks() {
  const { user } = useSession();
  const links = user
    ? [
        { href: "/biblioteca", label: "Mi biblioteca" },
        { href: "/compras", label: "Mis compras" },
      ]
    : [
        { href: "/login", label: "Iniciar sesión" },
        { href: "/registro", label: "Crear cuenta" },
      ];
  return links.map((link) => (
    <li key={link.href}>
      <Link href={link.href} className={LINK}>
        {link.label}
      </Link>
    </li>
  ));
}
