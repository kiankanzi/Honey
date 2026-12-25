"use client";

import type { ExternalToast } from "sonner";
import { shared } from "./shared";

/** Turns true with the first message. components/ui/toasts.tsx then brings the box they appear in. */
export const toastsWanted = shared(false);

let ready: () => void;
const box = new Promise<void>((done) => (ready = done));
/** Called once the box is on the page. */
export const toastsReady = () => ready();

const say = (kind: "message" | "success" | "error") => async (text: string, options?: ExternalToast) => {
  toastsWanted.set(true);
  const [{ toast }] = await Promise.all([import("sonner"), box]);
  toast[kind](text, options);
};

/** A message at the edge of the screen. The library behind it comes with the first one. */
export const toast = Object.assign(say("message"), { success: say("success"), error: say("error") });
