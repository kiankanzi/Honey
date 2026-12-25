import { AdminHeader } from "@/components/admin/bits";
import { Link } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

/** An order, product or story that was deleted, or a mistyped address. */
export default async function AdminNotFound() {
  const t = two(await pageLang());
  return (
    <>
      <AdminHeader title={t("این دیگر اینجا نیست", "This isn’t here any more")} note={t("شاید حذف شده باشد، یا نشانی اشتباه تایپ شده باشد.", "It may have been deleted, or the address has a typo.")} />
      <Button asChild>
        <Link href="/admin">{t("رفتن به نمای کلی", "Go to the overview")}</Link>
      </Button>
    </>
  );
}
