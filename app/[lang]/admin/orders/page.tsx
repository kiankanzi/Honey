import { AdminHeader, Latin, Nothing, one, orderTone, pageOf, Pager, Panel, SearchBox, Tag } from "@/components/admin/bits";
import { Link } from "@/components/store/lang";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { isOrderStatus, listOrders, PAGE_SIZE } from "@/lib/admin/data";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { count, orderMoney, orderStatusLabel, shortDate } from "@/lib/format";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { cn } from "@/lib/utils";

export const generateMetadata = titled("سفارش‌ها", "Orders");

export default async function OrdersPage({ searchParams }: PageProps<"/[lang]/admin/orders">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const params = await searchParams;
  const q = one(params.q).trim();
  const wanted = one(params.status);
  const status = isOrderStatus(wanted) ? wanted : "";
  const page = pageOf(params.page);
  const { rows, total } = await listOrders({ status: status || undefined, q, page });
  const link = (next: { status?: string; page?: number }) => {
    const s = new URLSearchParams();
    const st = next.status ?? status;
    if (st) s.set("status", st);
    if (q) s.set("q", q);
    if (next.page && next.page > 1) s.set("page", String(next.page));
    return s.size ? `/admin/orders?${s}` : "/admin/orders";
  };
  return (
    <>
      <AdminHeader title={t("سفارش‌ها", "Orders")} note={count(lang, total, "سفارش", "order")} />
      <div className="mb-5 grid gap-4">
        <SearchBox lang={lang} action="/admin/orders" q={q} label={t("شماره، نام یا ایمیل", "Number, name or email")} keep={{ status }} />
        <nav aria-label={t("وضعیت سفارش", "Order status")} className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
          {[["", t("همه", "All")], ...Object.entries(orderStatusLabel[lang])].map(([value, label]) => (
            <Link
              key={value}
              href={link({ status: value })}
              aria-current={status === value ? "page" : undefined}
              className={cn("flex h-10 shrink-0 items-center rounded-[10px] px-4 text-sm transition-colors hover:bg-muted", status === value && "bg-primary text-primary-foreground hover:bg-primary")}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <Panel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">{t("سفارش", "Order")}</TableHead>
                <TableHead className="max-sm:hidden">{t("ثبت", "Placed")}</TableHead>
                <TableHead>{t("مشتری", "Customer")}</TableHead>
                <TableHead className="max-sm:hidden">{t("وضعیت", "Status")}</TableHead>
                <TableHead className="pe-5 text-end">{t("جمع", "Total")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="ps-5">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium tabular-nums hover:underline">
                      <bdi>{o.number}</bdi>
                    </Link>
                    <span className="block text-muted-foreground sm:hidden">{shortDate(lang, o.createdAt)}</span>
                  </TableCell>
                  <TableCell className="max-sm:hidden">{shortDate(lang, o.createdAt)}</TableCell>
                  <TableCell className="max-sm:whitespace-normal">
                    {o.name}
                    <span className="mt-1 block sm:hidden">
                      <Tag tone={orderTone(o.status)}>{orderStatusLabel[lang][o.status]}</Tag>
                    </span>
                    <span className="block text-muted-foreground max-sm:hidden">
                      <Latin>{o.email}</Latin>
                    </span>
                  </TableCell>
                  <TableCell className="max-sm:hidden">
                    <Tag tone={orderTone(o.status)}>{orderStatusLabel[lang][o.status]}</Tag>
                  </TableCell>
                  <TableCell className="pe-5 text-end tabular-nums">{orderMoney(lang, o.total, o.currency)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Nothing>
            {q || status
              ? t("سفارشی با این مشخصات نیست.", "No order matches that.")
              : t("هنوز سفارشی نیامده. به محض ثبت، اینجا دیده می‌شود.", "No orders yet. They’ll appear here as they come in.")}
          </Nothing>
        )}
      </Panel>
      <Pager lang={lang} page={page} pages={Math.ceil(total / PAGE_SIZE)} href={(p) => link({ page: p })} />
    </>
  );
}
