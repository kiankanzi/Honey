"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { setOrderStatus } from "@/lib/actions/admin";
import { orderStatusLabel } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export function OrderStatusForm({ id, status }: { id: string; status: OrderStatus }) {
  const [value, setValue] = useState(status);
  const [pending, start] = useTransition();
  return (
    <div className="grid gap-3">
      <Select value={value} onValueChange={(v) => setValue(v as OrderStatus)}>
        <SelectTrigger aria-label="Order status" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(orderStatusLabel).map(([v, label]) => (
            <SelectItem key={v} value={v} className="py-2">
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        disabled={pending || value === status}
        onClick={() =>
          start(async () => {
            const r = await setOrderStatus(id, value).catch(() => ({ ok: false, message: "That didn't work. Try again." }));
            if (r.ok) toast.success(r.message);
            else {
              toast.error(r.message);
              setValue(status);
            }
          })
        }
      >
        {pending ? "Updating" : "Update status"}
      </Button>
      <p className="text-sm text-muted-foreground">
        No payment provider is connected, so mark an order as paid yourself once the money has arrived. Cancelling puts
        the items back in stock.
      </p>
    </div>
  );
}
