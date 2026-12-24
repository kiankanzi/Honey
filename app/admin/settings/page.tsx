import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/bits";
import { SettingsForm } from "@/components/admin/editor";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  return (
    <>
      <AdminHeader title="Settings" />
      <SettingsForm settings={await getSettings()} />
    </>
  );
}
