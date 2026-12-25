import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "./validation";

/**
 * Leads to another page once a form is done. With scripts, FormNote takes the browser there. A redirect
 * from an action would have the server fetch that page and pass it along, and for a page that is partly
 * made ahead of time a serverless host can answer with that part alone.
 */
export async function goOn(state: FormState, path: string): Promise<FormState> {
  if ((await headers()).has("next-action")) return { ...state, go: path };
  redirect(path);
}
