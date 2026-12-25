import { notFound } from "next/navigation";

/** Every address that matches no other page, so it gets the shop's own not-found page in its language. */
export default function Missing() {
  notFound();
}
