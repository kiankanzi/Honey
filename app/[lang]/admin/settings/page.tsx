import { AdminHeader } from "@/components/admin/bits";
import { SettingsForm } from "@/components/admin/editor";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data/catalog";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("تنظیمات", "Settings");

export default async function SettingsPage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  return (
    <>
      <AdminHeader title={two(lang)("تنظیمات", "Settings")} />
      <SettingsForm settings={await getSettings()} />
    </>
  );
}
