import type { Metadata } from "next";
import { FaqBrowser } from "@/components/store/faq-browser";
import { getSettings } from "@/lib/data/catalog";
import { faq } from "@/lib/faq";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(lang, "/faq", t("پرسش‌ها", "Questions and answers"), t("سفارش، ارسال، نگه‌داری عسل، و اینکه چه کسی نباید عسل بخورد.", "Answers about ordering, shipping, storing honey, and who shouldn’t eat it."));
}

export default async function FaqPage() {
  const lang = await pageLang();
  return (
    <div className="shell pt-9 pb-10 md:pt-16 md:pb-16">
      <h1 className="underlined-center mb-8 text-center text-d1 md:mb-10">{two(lang)("چه می‌خواهید بدانید؟", "What would you like to know?")}</h1>
      <FaqBrowser groups={faq(lang, await getSettings())} />
    </div>
  );
}
