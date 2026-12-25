"use client";

import { useState } from "react";
import { useLang, useTwo } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { setOrderStatus } from "@/lib/actions/admin";
import { orderStatusLabel } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { useResult } from "./actions";
import { trigger } from "./fields";

export function OrderStatusForm({ id, status }: { id: string; status: OrderStatus }) {
  const lang = useLang();
  const t = useTwo();
  const [value, setValue] = useState(status);
  const { pending, run } = useResult();
  return (
    <div className="grid gap-3">
      <Select value={value} onValueChange={(v) => setValue(v as OrderStatus)}>
        <SelectTrigger aria-label={t("وضعیت سفارش", "Order status")} className={trigger}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(orderStatusLabel[lang]).map(([v, label]) => (
            <SelectItem key={v} value={v} className="py-2">
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        disabled={pending || value === status}
        onClick={() =>
          run(
            () => setOrderStatus(lang, id, value),
            (r) => {
              if (!r.ok) setValue(status);
            },
          )
        }
      >
        {pending ? t("در حال تغییر", "Updating") : t("تغییر وضعیت", "Update status")}
      </Button>
      <p className="text-sm text-muted-foreground">
        {t(
          "درگاه پرداختی وصل نیست، پس وقتی پول رسید خودتان سفارش را «پرداخت‌شده» کنید. با لغو سفارش، موجودی به انبار برمی‌گردد.",
          "No payment provider is connected, so mark an order as paid yourself once the money has arrived. Cancelling puts the items back in stock.",
        )}
      </p>
    </div>
  );
}
