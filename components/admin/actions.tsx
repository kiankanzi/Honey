"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { toast } from "sonner";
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

function useResult() {
  const [pending, start] = useTransition();
  const run = (action: () => Promise<Result>) =>
    start(async () => {
      try {
        const r = await action();
        if (r.ok) toast.success(r.message);
        else toast.error(r.message);
      } catch {
        toast.error("That didn't work. Reload the page and try again.");
      }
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

export function DeleteButton({ what, detail, action, label = "Delete" }: { what: string; detail: string; action: () => Promise<Result>; label?: string }) {
  const { pending, run } = useResult();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="ghost" disabled={pending} aria-label={`${label} ${what}`}>
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {label} {what}?
          </AlertDialogTitle>
          <AlertDialogDescription>{detail}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => run(action)}>
            {label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Saving a product, article or recipe returns to its list. This says that it worked, once per save. */
export function SavedNote({ show, path, what }: { show: boolean; path: string; what: string }) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (!show) done.current = false;
    if (!show || done.current) return;
    done.current = true;
    toast.success(`${what} saved`);
    router.replace(path);
  }, [show, path, what, router]);
  return null;
}
