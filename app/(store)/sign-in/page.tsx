import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignInForm } from "@/components/store/account-forms";
import { AuthFrame, FormSkeleton } from "@/components/store/auth-frame";
import { currentUser, safeNext } from "@/lib/auth";
import { isReadOnly, READ_ONLY_MESSAGE } from "@/lib/db";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage(props: PageProps<"/sign-in">) {
  return (
    <AuthFrame title="Sign in" intro="See your orders and saved products, and check out faster.">
      <Suspense fallback={<FormSkeleton />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </AuthFrame>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const next = safeNext((await searchParams).next, "");
  const user = await currentUser();
  if (user) redirect(next || "/account");
  return (
    <>
      {isReadOnly() && <p className="mb-5 rounded-md border border-gold-ink/40 bg-gold/10 px-4 py-3">{READ_ONLY_MESSAGE}</p>}
      <SignInForm next={next} />
    </>
  );
}
