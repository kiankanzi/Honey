import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";
import { getSettings } from "@/lib/data/catalog";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { policies } from "@/lib/policies";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const { title, intro } = policies.terms(lang, await getSettings());
  return pageMeta(lang, "/terms", title, intro);
}

export default async function TermsPage() {
  return <Policy policy={policies.terms(await pageLang(), await getSettings())} />;
}
