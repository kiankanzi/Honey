import { ActionButton } from "@/components/admin/actions";
import { AdminHeader, Nothing, Panel, Tag } from "@/components/admin/bits";
import { Link } from "@/components/store/lang";
import { Stars } from "@/components/store/stars";
import { setReviewStatus } from "@/lib/actions/admin";
import { listReviews } from "@/lib/admin/data";
import { nameOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { shortDate } from "@/lib/format";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("نظرها", "Reviews");

export default async function ReviewsPage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const rows = await listReviews();
  return (
    <>
      <AdminHeader
        title={t("نظرها", "Reviews")}
        note={t("فقط کسی که خریده می‌تواند نظر بدهد، و تا تأیید نکنید دیده نمی‌شود.", "Only paying customers can write one, and none shows until you approve it.")}
      />
      <Panel>
        {rows.length ? (
          <ul className="divide-y">
            {rows.map(({ review: r, product, author }) => (
              <li key={r.id} className="flex flex-wrap items-start gap-x-8 gap-y-4 px-5 py-5">
                <div className="min-w-64 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars lang={lang} average={r.rating} />
                    <Tag tone={r.status === "pending" ? "wait" : r.status === "approved" ? "go" : "off"}>
                      {r.status === "pending" ? t("برای بررسی", "To check") : r.status === "approved" ? t("منتشرشده", "Approved") : t("ردشده", "Rejected")}
                    </Tag>
                  </div>
                  <p dir="auto" className="mt-2 font-medium">
                    {r.title}
                  </p>
                  <p dir="auto" className="mt-1 max-w-[70ch] break-words whitespace-pre-wrap">
                    {r.body}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {author ?? t("حساب حذف‌شده", "Deleted account")} {t("دربارهٔ", "on")}{" "}
                    {product ? (
                      <Link href={`/shop/${product.slug}`} className="textlink">
                        {nameOf(lang, product)}
                      </Link>
                    ) : (
                      t("محصولی حذف‌شده", "a deleted product")
                    )}
                    {t("،", ",")} {shortDate(lang, r.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {r.status !== "approved" && <ActionButton action={setReviewStatus.bind(null, lang, r.id, "approved")}>{t("انتشار", "Approve")}</ActionButton>}
                  {r.status !== "rejected" && (
                    <ActionButton variant="ghost" action={setReviewStatus.bind(null, lang, r.id, "rejected")}>
                      {t("رد", "Reject")}
                    </ActionButton>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing>{t("هنوز نظری نیست.", "No reviews yet.")}</Nothing>
        )}
      </Panel>
    </>
  );
}
