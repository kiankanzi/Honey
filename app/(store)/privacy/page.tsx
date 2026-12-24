import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";
import { getSettings } from "@/lib/data/catalog";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What HIVEN stores about you, why, and how to have it removed.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { contactEmail } = await getSettings();
  return (
    <Policy
      title="Privacy policy"
      text={`
We collect what we need to send you honey and answer your messages. We don't run ads, we don't use analytics or tracking, and we don't sell your details.

## What we store

- **Orders:** your name, email, phone if you give one, delivery address, what you ordered and any note.
- **Account:** your name, email, saved address, wishlist and reviews. Your password is stored as a one-way hash, so we can't read it.
- **Messages:** whatever you write in the contact form, with your name and email.
- **Letter:** your email address, if you sign up for it.
- **Abuse protection:** a count of attempts from your network address when you sign in, order or send a form. It expires within an hour and is then cleared.

We don't take card details on this site, because online payment isn't switched on.

## What stays in your browser

Your cart and wishlist are saved in your browser's own storage. If you sign in, two cookies keep you signed in for up to 30 days. They're needed for the account to work and aren't used for anything else.

## Pages that load from elsewhere

The page called "The jar in four scenes" loads its pictures and fonts from outside services, including Google Fonts. They can see your network address when that page loads. The rest of the site loads everything from our own address.

## How long we keep it

Order records are kept for as long as tax law requires. Everything else is kept until you ask us to remove it.

## Your choices

Write to ${contactEmail} to see what we hold about you, correct it, have it deleted, or stop the letter. You can change your name, address and password yourself in [your account](/account).
`}
    />
  );
}
