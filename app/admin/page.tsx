import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Nothing, orderTone, Panel, Tag } from "@/components/admin/bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getOverview, LOW_STOCK } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { moneyExact, orderStatusLabel, plural, shortDate } from "@/lib/format";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminHome() {
  await requireAdmin();
  const o = await getOverview();
  const todo = [
    { n: o.awaiting, one: "order awaiting payment", many: "orders awaiting payment", href: "/admin/orders?status=awaiting_payment" },
    { n: o.toPack, one: "paid order to pack", many: "paid orders to pack", href: "/admin/orders?status=paid" },
    { n: o.toShip, one: "packed order to ship", many: "packed orders to ship", href: "/admin/orders?status=packed" },
    { n: o.pendingReviews, one: "review to check", many: "reviews to check", href: "/admin/reviews" },
    { n: o.unread, one: "new message", many: "new messages", href: "/admin/messages" },
  ].filter((t) => t.n > 0);

  return (
    <>
      <AdminHeader title="Overview" />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid grid-cols-1 gap-6">
          <Panel title="Waiting for you">
            {todo.length ? (
              <ul className="divide-y">
                {todo.map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="flex items-baseline gap-4 px-5 py-3.5 transition-colors hover:bg-muted">
                      <span className="w-8 text-end text-xl font-medium tabular-nums">{t.n}</span>
                      {t.n === 1 ? t.one : t.many}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing>Nothing needs doing right now.</Nothing>
            )}
          </Panel>
          <Panel title="Latest orders" action={<Link href="/admin/orders" className="textlink text-sm">All orders</Link>}>
            {o.recent.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="ps-5">Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pe-5 text-end">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {o.recent.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="ps-5">
                        <Link href={`/admin/orders/${r.id}`} className="font-medium tabular-nums hover:underline">
                          {r.number}
                        </Link>
                        <span className="block text-muted-foreground">{shortDate(r.createdAt)}</span>
                      </TableCell>
                      <TableCell>{r.name}</TableCell>
                      <TableCell>
                        <Tag tone={orderTone(r.status)}>{orderStatusLabel[r.status]}</Tag>
                      </TableCell>
                      <TableCell className="pe-5 text-end tabular-nums">{moneyExact(r.totalCents)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Nothing>No orders yet. They&rsquo;ll appear here as they come in.</Nothing>
            )}
          </Panel>
        </div>
        <div className="grid grid-cols-1 gap-6">
          <Panel title="Paid sales, last 30 days">
            <div className="px-5 py-5">
              <p className="text-4xl font-medium tracking-tight tabular-nums">{moneyExact(o.salesCents)}</p>
              <p className="mt-1 text-muted-foreground">From {plural(o.salesCount, "order")} marked as paid</p>
            </div>
          </Panel>
          <Panel title="Low stock" action={<Link href="/admin/inventory" className="textlink text-sm">Inventory</Link>}>
            {o.low.length ? (
              <ul className="divide-y">
                {o.low.map((v) => (
                  <li key={v.id} className="flex items-baseline justify-between gap-4 px-5 py-3">
                    <span>
                      <Link href={`/admin/products/${v.productId}`} className="hover:underline">
                        {v.name}
                      </Link>
                      <span className="text-muted-foreground">, {v.label}</span>
                    </span>
                    <span className={v.stock === 0 ? "font-medium text-destructive" : "tabular-nums"}>{v.stock === 0 ? "Sold out" : `${v.stock} left`}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing>Every size has more than {LOW_STOCK} left.</Nothing>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
