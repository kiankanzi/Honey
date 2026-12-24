import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/bits";
import { ProductForm } from "@/components/admin/editor";
import { Button } from "@/components/ui/button";
import { getProductForEdit, listCategories } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([getProductForEdit(id), listCategories()]);
  if (!product) notFound();
  return (
    <>
      <AdminHeader title={product.name}>
        {product.status === "active" && (
          <Button asChild variant="outline">
            <Link href={`/shop/${product.slug}`}>View in shop</Link>
          </Button>
        )}
      </AdminHeader>
      <ProductForm key={product.id} product={product} categories={categories.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
