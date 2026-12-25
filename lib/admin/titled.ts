import "server-only";
import type { Metadata } from "next";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

/** `export const generateMetadata = titled("سفارش‌ها", "Orders")` */
export const titled = (fa: string, en: string) => async (): Promise<Metadata> => ({ title: two(await pageLang())(fa, en) });
