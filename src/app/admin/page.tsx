// src/app/admin/page.tsx
import {redirect} from "next/navigation";

// The admin opens on its first tab; the shell (header + tabs) lives in layout.tsx.
export default function AdminPage() {
  redirect("/admin/devis");
}
