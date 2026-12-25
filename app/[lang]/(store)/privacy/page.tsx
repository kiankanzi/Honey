import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";
import { getSettings } from "@/lib/data/catalog";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { policies } from "@/lib/policies";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const { title, intro } = policies.privacy(lang, await getSettings());
  return pageMeta(lang, "/privacy", title, intro);
}

export default async function PrivacyPage() {
  return <Policy policy={policies.privacy(await pageLang(), await getSettings())} />;
}
