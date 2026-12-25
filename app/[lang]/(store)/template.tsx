import { ViewTransition } from "react";

/**
 * One page gives way to the next, while the header and the background stay as they are and a product's
 * picture can travel by itself. The page is a single element, so the browser takes one picture of it
 * however many sections it has. What React leaves out, like going back, is up to components/arrivals.tsx.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div data-page>{children}</div>
    </ViewTransition>
  );
}
