import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Nothing, one, orderTone, pageOf, Pager, Panel, SearchBox, Tag } from "@/components/admin/bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { isOrderStatus, listOrders, PAGE_SIZE } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { moneyExact, orderStatusLabel, plural, shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const params = await searchParams;
  const q = one(params.q).trim();
  const status = isOrderStatus(one(params.status)) ? (one(params.status) as keyof typeof orderStatusLabel) : "";
  const page = pageOf(params.page);
  const { rows, total } = await listOrders({ status: isOrderStatus(status) ? status : undefined, q, page });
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
      <AdminHeader title="Orders" note={plural(total, "order")} />
      <div className="mb-5 grid gap-4">
        <SearchBox action="/admin/orders" q={q} label="Number, name or email" keep={{ status }} />
        <nav aria-label="Order status" className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {[["", "All"], ...Object.entries(orderStatusLabel)].map(([value, label]) => (
            <Link
              key={value}
              href={link({ status: value })}
              aria-current={status === value ? "page" : undefined}
              className={cn("flex h-9 shrink-0 items-center rounded-md px-3 text-sm transition-colors hover:bg-ivory", status === value && "bg-primary text-primary-foreground hover:bg-primary")}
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
                <TableHead className="ps-5">Order</TableHead>
                <TableHead>Placed</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pe-5 text-end">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="ps-5">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium tabular-nums hover:underline">
                      {o.number}
                    </Link>
                  </TableCell>
                  <TableCell>{shortDate(o.createdAt)}</TableCell>
                  <TableCell>
                    {o.name}
                    <span className="block text-muted-foreground">{o.email}</span>
                  </TableCell>
                  <TableCell>
                    <Tag tone={orderTone(o.status)}>{orderStatusLabel[o.status]}</Tag>
                  </TableCell>
                  <TableCell className="pe-5 text-end tabular-nums">{moneyExact(o.totalCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Nothing>{q || status ? "No order matches that." : "No orders yet. They’ll appear here as they come in."}</Nothing>
        )}
      </Panel>
      <Pager page={page} pages={Math.ceil(total / PAGE_SIZE)} href={(p) => link({ page: p })} />
    </>
  );
}
