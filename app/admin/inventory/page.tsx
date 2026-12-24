import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Panel, Tag } from "@/components/admin/bits";
import { StockForm } from "@/components/admin/editor";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listInventory, LOW_STOCK } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Inventory" };

export default async function InventoryPage() {
  await requireAdmin();
  const rows = await listInventory();
  return (
    <>
      <AdminHeader title="Inventory" note="Orders take stock off by themselves. Cancelling one puts it back." />
      <StockForm>
        <Panel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">Product</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="max-sm:hidden">SKU</TableHead>
                <TableHead className="max-sm:hidden">State</TableHead>
                <TableHead className="w-32 pe-5">In stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="ps-5 whitespace-normal">
                    <Link href={`/admin/products/${v.productId}`} className="font-medium hover:underline">
                      {v.name}
                    </Link>
                  </TableCell>
                  <TableCell>{v.label}</TableCell>
                  <TableCell className="text-muted-foreground max-sm:hidden">{v.sku}</TableCell>
                  <TableCell className="max-sm:hidden">
                    {v.status === "draft" ? <Tag tone="off">Hidden</Tag> : v.stock === 0 ? <Tag tone="wait">Sold out</Tag> : v.stock <= LOW_STOCK ? <Tag tone="wait">Low</Tag> : <Tag tone="go">In stock</Tag>}
                  </TableCell>
                  <TableCell className="pe-5">
                    <input type="hidden" name={`was:${v.id}`} value={v.stock} />
                    <Input key={v.stock} name={`stock:${v.id}`} defaultValue={v.stock} inputMode="numeric" aria-label={`Stock of ${v.name}, ${v.label}`} className="h-9 text-end tabular-nums" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </StockForm>
    </>
  );
}
