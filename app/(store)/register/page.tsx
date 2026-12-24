import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RegisterForm } from "@/components/store/account-forms";
import { AuthFrame, FormSkeleton } from "@/components/store/auth-frame";
import { currentUser, safeNext } from "@/lib/auth";
import { isReadOnly, READ_ONLY_MESSAGE } from "@/lib/db";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default function RegisterPage(props: PageProps<"/register">) {
  return (
    <AuthFrame title="Create an account" intro="Keep your orders, address and wishlist in one place.">
      <Suspense fallback={<FormSkeleton />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </AuthFrame>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/register">, "searchParams">) {
  const next = safeNext((await searchParams).next, "");
  const user = await currentUser();
  if (user) redirect(next || "/account");
  return (
    <>
      {isReadOnly() && <p className="mb-5 rounded-md border border-gold-ink/40 bg-gold/10 px-4 py-3">{READ_ONLY_MESSAGE}</p>}
      <RegisterForm next={next} />
    </>
  );
}
