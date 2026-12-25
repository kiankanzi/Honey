import { AdminHeader, Latin, Nothing, one, pageOf, Pager, Panel, SearchBox } from "@/components/admin/bits";
import { Link } from "@/components/store/lang";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listCustomers, PAGE_SIZE } from "@/lib/admin/data";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { count, money, orderMoney, shortDate } from "@/lib/format";
import { number, two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("مشتری‌ها", "Customers");

export default async function CustomersPage({ searchParams }: PageProps<"/[lang]/admin/customers">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const params = await searchParams;
  const q = one(params.q).trim();
  const page = pageOf(params.page);
  const { rows, total } = await listCustomers({ q, page });
  return (
    <>
      <AdminHeader
        title={t("مشتری‌ها", "Customers")}
        note={t(`${count(lang, total, "حساب", "account")}. مهمان‌ها در سفارش‌ها دیده می‌شوند.`, `${count(lang, total, "حساب", "account")}. Guests appear under Orders.`)}
      />
      <div className="mb-5">
        <SearchBox lang={lang} action="/admin/customers" q={q} label={t("نام یا ایمیل", "Name or email")} />
      </div>
      <Panel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">{t("مشتری", "Customer")}</TableHead>
                <TableHead className="max-sm:hidden">{t("عضویت", "Joined")}</TableHead>
                <TableHead className="text-end">{t("سفارش‌ها", "Orders")}</TableHead>
                <TableHead className="pe-5 text-end">{t("پرداخت‌شده", "Paid")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="ps-5">
                    <span className="font-medium">{u.name}</span>
                    <span className="block text-muted-foreground">
                      <Latin>{u.email}</Latin>
                    </span>
                  </TableCell>
                  <TableCell className="max-sm:hidden">{shortDate(lang, u.createdAt)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {u.orders ? (
                      <Link href={`/admin/orders?q=${encodeURIComponent(u.email)}`} className="textlink">
                        {number(lang, u.orders)}
                      </Link>
                    ) : (
                      number(lang, 0)
                    )}
                  </TableCell>
                  <TableCell className="pe-5 text-end tabular-nums">
                    {(u.paid > 0 || !u.paidUsd) && money(lang, u.paid)}
                    {u.paidUsd > 0 && <span className="block">{orderMoney(lang, u.paidUsd, "USD")}</span>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Nothing>{q ? t(`مشتری‌ای با «${q}» پیدا نشد.`, `No customer matches “${q}”.`) : t("هنوز کسی حساب نساخته است.", "Nobody has created an account yet.")}</Nothing>
        )}
      </Panel>
      <Pager lang={lang} page={page} pages={Math.ceil(total / PAGE_SIZE)} href={(p) => `/admin/customers?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`} />
    </>
  );
}
