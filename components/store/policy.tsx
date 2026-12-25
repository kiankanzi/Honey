import { Info } from "lucide-react";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import type { Policy as Text } from "@/lib/policies";
import { number } from "@/lib/i18n";
import { PageHeader } from "./page-header";
import { headingsIn, Prose } from "./prose";

export async function Policy({ policy }: { policy: Text }) {
  const lang = await pageLang();
  const t = two(lang);
  const parts = headingsIn(policy.body);
  return (
    <>
      <PageHeader title={policy.title}>
        <p>{policy.intro}</p>
      </PageHeader>
      <div className="shell grid grid-cols-[minmax(0,1fr)] items-start gap-3 pb-10 md:pb-16 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-5">
        <aside className="under-header grid gap-3 max-lg:static!">
          <p className="flex gap-3 rounded-2xl border border-edge bg-secondary p-4 text-[0.9375rem]">
            <Info aria-hidden className="mt-1 size-5 shrink-0 text-brand" strokeWidth={2} />
            {t("این متن پیش‌نویس است و پیش از باز شدن فروشگاه باید از نظر حقوقی بررسی شود.", "Draft. This needs a legal review before the shop opens.")}
          </p>
          {parts.length > 2 && (
            <nav aria-label={t("در این صفحه", "On this page")} className="panel p-2 max-lg:hidden">
              <ol className="grid gap-0.5">
                {parts.map((h, i) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="flex items-baseline gap-3 rounded-[10px] px-3 py-2 font-semibold transition-colors duration-300 hover:bg-accent">
                      <span aria-hidden className="w-4 text-sm text-brand tabular-nums">
                        {number(lang, i + 1)}
                      </span>
                      {h.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </aside>
        <div className="panel p-5 md:p-10">
          <Prose text={policy.body} className="max-w-[44rem]" />
        </div>
      </div>
    </>
  );
}
