import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignInForm } from "@/components/store/account-forms";
import { AuthFrame, FormSkeleton } from "@/components/store/auth-frame";
import { Say } from "@/components/store/lang";
import { currentUser, safeNext } from "@/lib/auth";
import { isReadOnly, READ_ONLY_MESSAGE } from "@/lib/db";
import { localPath, two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("ورود", "Sign in"), robots: { index: false } };
}

export default async function SignInPage(props: PageProps<"/[lang]/sign-in">) {
  const t = two(await pageLang());
  return (
    <AuthFrame title={t("ورود", "Sign in")} intro={t("سفارش‌ها و پسندیده‌هایتان را ببینید و سریع‌تر خرید کنید.", "See your orders and saved products, and check out faster.")}>
      <Suspense fallback={<FormSkeleton />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </AuthFrame>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/[lang]/sign-in">, "searchParams">) {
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
      <SignInForm next={next} />
    </>
  );
}
