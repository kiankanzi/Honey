import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RegisterForm } from "@/components/store/account-forms";
import { AuthFrame, FormSkeleton } from "@/components/store/auth-frame";
import { Say } from "@/components/store/lang";
import { currentUser, safeNext } from "@/lib/auth";
import { isReadOnly, READ_ONLY_MESSAGE } from "@/lib/db";
import { localPath, two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("ساختن حساب", "Create an account"), robots: { index: false } };
}

export default async function RegisterPage(props: PageProps<"/[lang]/register">) {
  const t = two(await pageLang());
  return (
    <AuthFrame title={t("ساختن حساب", "Create an account")} intro={t("سفارش‌ها، نشانی و پسندیده‌هایتان یک جا می‌ماند.", "Keep your orders, address and wishlist in one place.")}>
      <Suspense fallback={<FormSkeleton />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </AuthFrame>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/[lang]/register">, "searchParams">) {
  const next = safeNext((await searchParams).next, "");
  const user = await currentUser();
  if (user) redirect(next || localPath(await pageLang(), "/account"));
  return (
    <>
      {isReadOnly() && (
        <p className="mb-5 rounded-[1.5rem] bg-primary/25 px-6 py-4">
          <Say>{READ_ONLY_MESSAGE}</Say>
        </p>
      )}
      <RegisterForm next={next} />
    </>
  );
}
