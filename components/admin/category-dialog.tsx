"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { categories } from "@/lib/db/schema";
import { CategoryForm } from "./editor";

export function CategoryDialog({ category }: { category?: typeof categories.$inferSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {category ? (
          <Button size="sm" variant="outline" aria-label={`Edit ${category.name}`}>
            Edit
          </Button>
        ) : (
          <Button>Add category</Button>
        )}
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-d4">{category ? `Edit ${category.name}` : "Add category"}</DialogTitle>
        </DialogHeader>
        <CategoryForm category={category} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
