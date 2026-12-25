"use client";

import { Search } from "lucide-react";
import { lazy, Suspense, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useApart } from "./apart";
import { useTwo } from "./lang";

const load = () => import("./search-sheet");
const SearchSheet = lazy(load);

/** The search button. The box it opens is fetched once the page is at rest. */
export function SearchPanel() {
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
        className="max-xl:w-11 max-xl:px-0"
        aria-label={t("جست‌وجو", "Search")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
      >
        <Search strokeWidth={2} />
        <span className="max-xl:hidden">{t("جست‌وجو", "Search")}</span>
      </Button>
      {used && (
        <Suspense>
          <SearchSheet open={open} onOpenChange={setOpen} back={button} />
        </Suspense>
      )}
    </>
  );
}
