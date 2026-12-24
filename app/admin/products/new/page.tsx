import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/bits";
import { ProductForm } from "@/components/admin/editor";
import { listCategories } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await listCategories();
  return (
    <>
      <AdminHeader title="Add product" />
      <ProductForm categories={categories.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
