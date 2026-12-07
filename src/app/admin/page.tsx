import type { Metadata } from "next";
import { AdminDashboard } from "./admin-dashboard";

export const metadata: Metadata = { title: "Administración" };

export default function AdminHomePage() {
  return <AdminDashboard />;
}
