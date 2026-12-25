"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { changePassword, register, signIn, signOut, updateAddress, updateProfile } from "@/lib/actions/account";
import type { Address } from "@/lib/types";
import type { FormState } from "@/lib/validation";
import { wishlist } from "@/lib/wishlist";
import { FormNote, Submit, TextField } from "./form";
import { Link, useLang, useTwo } from "./lang";
import { ProvinceField } from "./province-field";

/** Tells the server which language to go on in. */
const Language = () => <input type="hidden" name="lang" value={useLang()} />;
const withNext = (path: string, next: string) => (next ? `${path}?next=${encodeURIComponent(next)}` : path);

export function SignInForm({ next }: { next: string }) {
  const t = useTwo();
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} noValidate className="grid gap-5">
      <FormNote state={state} />
      <Language />
      <input type="hidden" name="next" value={next} />
      <TextField name="email" label={t("ایمیل", "Email")} type="email" latin autoComplete="username" state={state} />
      <TextField name="password" label={t("رمز", "Password")} type="password" latin autoComplete="current-password" state={state} />
      <Submit pending={pending || !!state.go} busy={t("در حال ورود", "Signing in")} className="mt-1">
        {t("ورود", "Sign in")}
      </Submit>
      <div className="mt-2 grid gap-2 text-muted-foreground">
        <p>
          {t("حساب ندارید؟ ", "New here? ")}
          <Link href={withNext("/register", next)} className="textlink text-foreground">
            {t("یکی بسازید", "Create an account")}
          </Link>
        </p>
        <p>
          {t("رمز را فراموش کرده‌اید؟ هنوز نمی‌توانیم آن را با ایمیل عوض کنیم. ", "Forgotten your password? We can’t reset it by email yet, so ")}
          <Link href="/contact" className="textlink text-foreground">
            {t("به ما پیام بدهید", "write to us")}
          </Link>
          .
        </p>
      </div>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const t = useTwo();
  const [state, action, pending] = useActionState<FormState, FormData>(register, {});
  return (
    <form action={action} noValidate className="grid gap-5">
      <FormNote state={state} />
      <Language />
      <input type="hidden" name="next" value={next} />
      <TextField name="name" label={t("نام و نام خانوادگی", "Name")} autoComplete="name" state={state} />
      <TextField name="email" label={t("ایمیل", "Email")} type="email" latin autoComplete="username" state={state} />
      <TextField name="password" label={t("رمز", "Password")} type="password" latin autoComplete="new-password" hint={t("دست‌کم ۱۰ نویسه. سه چهار کلمهٔ پشت سر هم خوب است.", "At least 10 characters. Three or four words work well.")} state={state} />
      <Submit pending={pending || !!state.go} busy={t("در حال ساختن", "Creating account")} className="mt-1">
        {t("ساختن حساب", "Create account")}
      </Submit>
      <div className="mt-2 grid gap-2 text-muted-foreground">
        <p>
          {t("حساب دارید؟ ", "Already have one? ")}
          <Link href={withNext("/sign-in", next)} className="textlink text-foreground">
            {t("وارد شوید", "Sign in")}
          </Link>
        </p>
        <p className="text-[0.9375rem]">
          {t("مشخصاتتان فقط برای همین حساب به کار می‌رود. ", "We only use your details to run your account. See our ")}
          <Link href="/privacy" className="textlink">
            {t("حریم خصوصی", "privacy policy")}
          </Link>
          {t(" را بخوانید.", ".")}
        </p>
      </div>
    </form>
  );
}

export function SignOutButton() {
  const t = useTwo();
  return (
    <form action={signOut} onSubmit={() => wishlist.forget()}>
      <Language />
      <Button type="submit" variant="outline">
        {t("خروج", "Sign out")}
      </Button>
    </form>
  );
}

export function ProfileForm({ name, phone, email }: { name: string; phone: string | null; email: string }) {
  const t = useTwo();
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <TextField name="name" label={t("نام و نام خانوادگی", "Name")} autoComplete="name" defaultValue={name} state={state} />
      <TextField name="phone" label={t("موبایل", "Mobile")} type="tel" latin autoComplete="tel" optional defaultValue={phone ?? ""} state={state} />
      <p className="text-muted-foreground sm:col-span-2">
        {t("با ", "You sign in with ")}
        <bdi className="text-foreground">{email}</bdi>
        {t(" وارد می‌شوید. اگر باید عوض شود به ما پیام بدهید.", ". Write to us if it needs changing.")}
      </p>
      <Submit pending={pending} busy={t("در حال ذخیره", "Saving")} size="default" className="justify-self-start">
        {t("ذخیرهٔ مشخصات", "Save details")}
      </Submit>
    </form>
  );
}

export function AddressForm({ address }: { address: Address | null }) {
  const t = useTwo();
  const [state, action, pending] = useActionState<FormState, FormData>(updateAddress, {});
  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <ProvinceField state={state} defaultValue={address?.region} />
      <TextField name="city" label={t("شهر", "City")} autoComplete="address-level2" state={state} defaultValue={address?.city} />
      <TextField name="line1" label={t("نشانی", "Street address")} autoComplete="address-line1" state={state} defaultValue={address?.line1} hint={t("خیابان، کوچه و پلاک", "Street, alley and number")} className="sm:col-span-2" />
      <TextField name="line2" label={t("واحد و طبقه", "Flat and floor")} autoComplete="address-line2" optional state={state} defaultValue={address?.line2} />
      <TextField name="postcode" label={t("کد پستی", "Postal code")} autoComplete="postal-code" inputMode="numeric" latin state={state} defaultValue={address?.postcode} />
      <input type="hidden" name="country" value="Iran" />
      <Submit pending={pending} busy={t("در حال ذخیره", "Saving")} size="default" className="justify-self-start sm:col-span-2">
        {t("ذخیرهٔ نشانی", "Save address")}
      </Submit>
    </form>
  );
}

export function PasswordForm() {
  const t = useTwo();
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, {});
  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <TextField name="current" label={t("رمز فعلی", "Current password")} type="password" latin autoComplete="current-password" state={state} />
      <TextField name="password" label={t("رمز تازه", "New password")} type="password" latin autoComplete="new-password" hint={t("دست‌کم ۱۰ نویسه", "At least 10 characters")} state={state} />
      <Submit pending={pending} busy={t("در حال تغییر", "Changing")} size="default" className="justify-self-start">
        {t("تغییر رمز", "Change password")}
      </Submit>
    </form>
  );
}
