"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { changePassword, register, signIn, signOut, updateAddress, updateProfile } from "@/lib/actions/account";
import { shipsTo } from "@/lib/site";
import type { Address } from "@/lib/types";
import type { FormState } from "@/lib/validation";
import { wishlist } from "@/lib/wishlist";
import { FormNote, Submit, TextField } from "./form";

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} noValidate className="grid gap-5">
      <FormNote state={state} />
      <input type="hidden" name="next" value={next} />
      <TextField name="email" label="Email" type="email" autoComplete="username" state={state} />
      <TextField name="password" label="Password" type="password" autoComplete="current-password" state={state} />
      <Submit pending={pending} busy="Signing in">
        Sign in
      </Submit>
      <p className="text-[0.9375rem] text-muted-foreground">
        New here?{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="textlink text-foreground">
          Create an account
        </Link>
      </p>
      <p className="text-[0.9375rem] text-muted-foreground">
        Forgotten your password? We can&rsquo;t reset it by email yet, so{" "}
        <Link href="/contact" className="textlink text-foreground">
          write to us
        </Link>
        .
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(register, {});
  return (
    <form action={action} noValidate className="grid gap-5">
      <FormNote state={state} />
      <input type="hidden" name="next" value={next} />
      <TextField name="name" label="Name" autoComplete="name" state={state} />
      <TextField name="email" label="Email" type="email" autoComplete="username" state={state} />
      <TextField name="password" label="Password" type="password" autoComplete="new-password" hint="At least 10 characters. Three or four words work well." state={state} />
      <Submit pending={pending} busy="Creating account">
        Create account
      </Submit>
      <p className="text-[0.9375rem] text-muted-foreground">
        Already have one?{" "}
        <Link href={next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in"} className="textlink text-foreground">
          Sign in
        </Link>
      </p>
      <p className="text-sm text-muted-foreground">
        We only use your details to run your account. See our{" "}
        <Link href="/privacy" className="textlink">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}

export function SignOutButton() {
  return (
    <form action={signOut} onSubmit={() => wishlist.forget()}>
      <Button type="submit" variant="outline">
        Sign out
      </Button>
    </form>
  );
}

export function ProfileForm({ name, phone, email }: { name: string; phone: string | null; email: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <TextField name="name" label="Name" autoComplete="name" defaultValue={name} state={state} />
      <TextField name="phone" label="Phone" type="tel" autoComplete="tel" optional defaultValue={phone ?? ""} state={state} />
      <p className="text-[0.9375rem] text-muted-foreground sm:col-span-2">
        You sign in with <span className="text-foreground">{email}</span>. Write to us if it needs changing.
      </p>
      <Submit pending={pending} busy="Saving" size="default" className="justify-self-start">
        Save details
      </Submit>
    </form>
  );
}

export function AddressForm({ address }: { address: Address | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateAddress, {});
  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-6">
      <div className="empty:hidden sm:col-span-6">
        <FormNote state={state} />
      </div>
      <TextField name="line1" label="Street address" autoComplete="address-line1" state={state} defaultValue={address?.line1} className="sm:col-span-6" />
      <TextField name="line2" label="Apartment, floor" autoComplete="address-line2" optional state={state} defaultValue={address?.line2} className="sm:col-span-6" />
      <TextField name="city" label="City" autoComplete="address-level2" state={state} defaultValue={address?.city} className="sm:col-span-3" />
      <TextField name="region" label="State" autoComplete="address-level1" state={state} defaultValue={address?.region} className="sm:col-span-2" />
      <TextField name="postcode" label="ZIP" autoComplete="postal-code" inputMode="numeric" state={state} defaultValue={address?.postcode} />
      <input type="hidden" name="country" value={shipsTo[0]} />
      <Submit pending={pending} busy="Saving" size="default" className="justify-self-start sm:col-span-6">
        Save address
      </Submit>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, {});
  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="empty:hidden sm:col-span-2">
        <FormNote state={state} />
      </div>
      <TextField name="current" label="Current password" type="password" autoComplete="current-password" state={state} />
      <TextField name="password" label="New password" type="password" autoComplete="new-password" hint="At least 10 characters" state={state} />
      <Submit pending={pending} busy="Changing" size="default" className="justify-self-start">
        Change password
      </Submit>
    </form>
  );
}
