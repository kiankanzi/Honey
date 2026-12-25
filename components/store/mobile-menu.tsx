"use client";

import { Menu } from "lucide-react";
import { lazy, Suspense, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useApart } from "./apart";
import { useTwo } from "./lang";

const load = () => import("./menu-sheet");
const MenuSheet = lazy(load);

/** The menu button on small screens. The menu itself is fetched once the page is at rest. */
export function MobileMenu() {
  const t = useTwo();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useApart(load);
  return (
    <>
      <Button
        ref={button}
        type="button"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label={t("باز کردن منو", "Open menu")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
      >
        <Menu strokeWidth={2} />
      </Button>
      {used && (
        <Suspense>
          <MenuSheet open={open} onOpenChange={setOpen} back={button} />
        </Suspense>
      )}
    </>
  );
}
