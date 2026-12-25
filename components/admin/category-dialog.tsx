"use client";

import { useState } from "react";
import { useLang, useTwo } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { nameOf } from "@/lib/admin/fields";
import type { categories } from "@/lib/db/schema";
import { say } from "@/lib/messages";
import { toast } from "@/lib/toast";
import { CategoryForm } from "./editor";

export function CategoryDialog({ category }: { category?: typeof categories.$inferSelect }) {
  const lang = useLang();
  const t = useTwo();
  const [open, setOpen] = useState(false);
  const title = category ? t(`ویرایش ${nameOf(lang, category)}`, `Edit ${nameOf(lang, category)}`) : t("دستهٔ تازه", "Add category");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {category ? (
          <Button size="sm" variant="outline" aria-label={title}>
            {t("ویرایش", "Edit")}
          </Button>
        ) : (
          <Button>{title}</Button>
        )}
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="pe-8 text-d4">{title}</DialogTitle>
        </DialogHeader>
        <CategoryForm
          category={category}
          onSaved={() => {
            setOpen(false);
            toast.success(say(lang, "admin.category.saved"));
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
