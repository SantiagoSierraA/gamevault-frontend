import type { Metadata } from "next";
import { AdminDashboard } from "./admin-dashboard";

export const metadata: Metadata = { title: "Administración" };

// Espera la sesión del navegador (RoleGate): no puede ser una navegación instantánea.
export const instant = false;

export default function AdminHomePage() {
  return <AdminDashboard />;
}
