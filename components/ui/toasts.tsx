"use client";

import { lazy, Suspense, useEffect } from "react";
import { toastsReady, toastsWanted } from "@/lib/toast";

const Toaster = lazy(() => import("./sonner").then((x) => ({ default: x.Toaster })));

/** The place where messages appear. It isn't there until the first one is sent. */
export function Toasts(props: React.ComponentProps<typeof Toaster>) {
  const wanted = toastsWanted.use();
  return (
    wanted && (
      <Suspense>
        <Toaster {...props} />
        <Ready />
      </Suspense>
    )
  );
}

function Ready() {
  useEffect(toastsReady, []);
  return null;
}
