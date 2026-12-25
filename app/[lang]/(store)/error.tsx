"use client";

import { useEffect } from "react";
import { Link, useTwo } from "@/components/store/lang";
import { LogoTile } from "@/components/store/logo";
import { Button } from "@/components/ui/button";

export default function StoreError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTwo();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="shell flex flex-col items-center py-14 text-center md:py-24">
      <LogoTile className="mb-6 size-14" />
      <h1 className="underlined-center text-d2">{t("این صفحه باز نشد", "This page didn’t load")}</h1>
      <p className="mt-5 max-w-[52ch] text-[1.0625rem] text-pretty text-muted-foreground">
        {t("مشکل از سمت ماست و سبدتان سر جایش است. دوباره امتحان کنید. اگر باز هم نشد، به ما بگویید چه می‌کردید", "Something failed on our side. Your cart is safe. Try again, and if it keeps happening, tell us what you were doing")}
        {error.digest && (
          <>
            {t(" و این کد را هم بنویسید: ", " and mention code ")}
            <bdi>{error.digest}</bdi>
          </>
        )}
        .
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={reset}>
          {t("دوباره", "Try again")}
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/contact">{t("تماس با ما", "Contact us")}</Link>
        </Button>
      </div>
    </div>
  );
}
