import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import type { Policy as Text } from "@/lib/policies";
import { number } from "@/lib/i18n";
import { headingsIn, Prose } from "./prose";

export async function Policy({ policy }: { policy: Text }) {
  const lang = await pageLang();
  const t = two(lang);
  const parts = headingsIn(policy.body);
  return (
    <div className="shell pt-10 pb-16 md:pt-20 md:pb-28">
      <h1 className="max-w-[14ch] text-d1">{policy.title}</h1>
      <p className="mt-4 max-w-[56ch] text-xl text-pretty text-muted-foreground">{policy.intro}</p>
      <div className="mt-10 grid gap-x-20 gap-y-10 md:mt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="rounded-[2rem_2rem_2rem_5rem] bg-honey/30 px-7 py-5">{t("این متن پیش‌نویس است و پیش از باز شدن فروشگاه باید از نظر حقوقی بررسی شود.", "Draft. This needs a legal review before the shop opens.")}</p>
          {parts.length > 2 && (
            <nav aria-label={t("در این صفحه", "On this page")} className="mt-8 max-lg:hidden">
              <ol className="grid gap-1">
                {parts.map((h, i) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="group flex items-baseline gap-3 py-1 text-muted-foreground transition-colors duration-300 hover:text-foreground">
                      <span aria-hidden className="w-4 text-sm tabular-nums opacity-70">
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
        <Prose text={policy.body} className="max-w-[44rem]" />
      </div>
    </div>
  );
}
