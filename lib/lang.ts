import { lang as segment } from "next/root-params";
import type { Lang } from "./i18n";

/** The language of the page being rendered. For Server Components; client ones have useLang(). */
export const pageLang = async (): Promise<Lang> => ((await segment()) === "en" ? "en" : "fa");
