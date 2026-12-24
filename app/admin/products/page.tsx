import type { Metadata } from "next";
import Link from "next/link";
import { DeleteButton, SavedNote } from "@/components/admin/actions";
import { AdminHeader, Nothing, one, Panel, SearchBox, Tag } from "@/components/admin/bits";
import { Photo } from "@/components/store/photo";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteProduct } from "@/lib/actions/admin";
import { listProducts } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { money, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const params = await searchParams;
  const q = one(params.q).trim();
  const rows = await listProducts(q);
  return (
    <>
      <SavedNote saved={one(params.saved)} path="/admin/products" what="Product" />
      <AdminHeader title="Products" note={plural(rows.length, "product")}>
        <Button asChild>
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </AdminHeader>
      <div className="mb-5">
        <SearchBox action="/admin/products" q={q} label="Search products" />
      </div>
      <Panel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">Product</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-end">From</TableHead>
                <TableHead className="text-end">Stock</TableHead>
                <TableHead className="pe-3">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p) => {
                const stock = p.variants.reduce((n, v) => n + v.stock, 0);
                return (
                  <TableRow key={p.id}>
                    <TableCell className="ps-5">
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 font-medium hover:underline">
                        <span className="relative aspect-4/5 w-10 shrink-0 overflow-hidden rounded-sm bg-ivory">
                          <Photo src={p.images[0]?.src ?? ""} alt="" sizes="40px" />
                        </span>
                        {p.name}
                      </Link>
                    </TableCell>
                    <TableCell>{p.status === "active" ? <Tag tone="go">On sale</Tag> : <Tag tone="off">Hidden</Tag>}</TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell className="text-end tabular-nums">{p.variants.length ? money(Math.min(...p.variants.map((v) => v.priceCents))) : "No sizes"}</TableCell>
                    <TableCell className={`text-end tabular-nums ${stock === 0 ? "font-medium text-destructive" : ""}`}>{stock}</TableCell>
                    <TableCell className="pe-3 text-end">
                      <DeleteButton
                        what={p.name}
                        detail="It disappears from the shop, along with its sizes, reviews and wishlist entries. Past orders keep their record of it."
                        action={deleteProduct.bind(null, p.id)}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <Nothing>{q ? `No product matches “${q}”.` : "No products yet. Add the first one."}</Nothing>
        )}
      </Panel>
    </>
  );
}
