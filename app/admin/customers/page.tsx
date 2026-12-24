import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Nothing, one, pageOf, Pager, Panel, SearchBox } from "@/components/admin/bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listCustomers, PAGE_SIZE } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { moneyExact, plural, shortDate } from "@/lib/format";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  await requireAdmin();
  const params = await searchParams;
  const q = one(params.q).trim();
  const page = pageOf(params.page);
  const { rows, total } = await listCustomers({ q, page });
  return (
    <>
      <AdminHeader title="Customers" note={`${plural(total, "account")}. Guests appear under Orders.`} />
      <div className="mb-5">
        <SearchBox action="/admin/customers" q={q} label="Name or email" />
      </div>
      <Panel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">Customer</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-end">Orders</TableHead>
                <TableHead className="pe-5 text-end">Paid</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="ps-5">
                    <span className="font-medium">{u.name}</span>
                    <span className="block text-muted-foreground">{u.email}</span>
                  </TableCell>
                  <TableCell>{shortDate(u.createdAt)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {u.orders ? (
                      <Link href={`/admin/orders?q=${encodeURIComponent(u.email)}`} className="textlink">
                        {u.orders}
                      </Link>
                    ) : (
                      0
                    )}
                  </TableCell>
                  <TableCell className="pe-5 text-end tabular-nums">{moneyExact(u.paidCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Nothing>{q ? `No customer matches “${q}”.` : "Nobody has created an account yet."}</Nothing>
        )}
      </Panel>
      <Pager page={page} pages={Math.ceil(total / PAGE_SIZE)} href={(p) => `/admin/customers?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`} />
    </>
  );
}
