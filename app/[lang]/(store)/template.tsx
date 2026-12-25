import { ViewTransition } from "react";

/** Pages cross-fade. The header and the bottom bar stay put, and a picture can travel between pages. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
