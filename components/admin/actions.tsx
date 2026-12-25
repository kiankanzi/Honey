"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { useLang, useTwo } from "@/components/store/lang";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { Result } from "@/lib/actions/admin";
import { localPath } from "@/lib/i18n";
import { say } from "@/lib/messages";
import { toast } from "@/lib/toast";

/** Runs an action, says how it went, and hands the answer back. */
export function useResult() {
  const lang = useLang();
  const [pending, start] = useTransition();
  const run = (action: () => Promise<Result>, then?: (r: Result) => void) =>
    start(async () => {
      const r = await action().catch((): Result => ({ ok: false, message: "admin.failed" }));
      (r.ok ? toast.success : toast.error)(say(lang, r.message), { description: r.detail });
      then?.(r);
    });
  return { pending, run };
}

export function ActionButton({ action, children, ...props }: { action: () => Promise<Result> } & Omit<React.ComponentProps<typeof Button>, "onClick">) {
  const { pending, run } = useResult();
  return (
    <Button size="sm" variant="outline" disabled={pending} {...props} onClick={() => run(action)}>
      {children}
    </Button>
  );
}

export function DeleteButton({ what, detail, action }: { what: string; detail: string; action: () => Promise<Result> }) {
  const t = useTwo();
  const { pending, run } = useResult();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="ghost" disabled={pending} aria-label={t(`حذف ${what}`, `Delete ${what}`)}>
          {t("حذف", "Delete")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="p-6">
        <AlertDialogHeader>
          <AlertDialogTitle>{t(`«${what}» حذف شود؟`, `Delete ${what}?`)}</AlertDialogTitle>
          <AlertDialogDescription className="text-[0.9375rem]">{detail}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="-mx-6 -mb-6 px-6">
          <AlertDialogCancel>{t("نه، بماند", "Keep it")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => run(action)}>
            {t("حذف", "Delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Saving a product, article or recipe returns to its list. This says that it worked, once per save. */
export function SavedNote({ saved, path, message }: { saved: string; path: string; message: string }) {
  const lang = useLang();
  const router = useRouter();
  const shown = useRef("");
  useEffect(() => {
    if (!saved || shown.current === saved) return;
    shown.current = saved;
    toast.success(say(lang, message));
    router.replace(localPath(lang, path));
  }, [saved, path, message, lang, router]);
  return null;
}
