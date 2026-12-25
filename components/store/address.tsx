"use client";

import { useSearchParams } from "next/navigation";
import { createContext, Fragment, useContext, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

export type Address = { get(name: string): string | null };

const plain = new URLSearchParams();
const Asked = createContext<Address>(plain);

/** What the address asks for after its question mark, inside a page wrapped in ByAddress. */
export const useAddress = () => useContext(Asked);

const never = () => () => {};

/**
 * For pages whose filters live in the address. The page is made ahead of time with everything on it, so
 * it can be shown at once, and takes up its filters when it comes alive. Until then a filtered page stays
 * unseen (see [data-by-address] in globals.css). Without scripts it simply shows everything.
 */
export function ByAddress({ children }: { children: React.ReactNode }) {
  const live = useSyncExternalStore(never, () => true, () => false);
  const [{ asked, turn }, setState] = useState<{ asked: Address; turn: number }>({ asked: plain, turn: 0 });
  return (
    <Asked value={asked}>
      {live && (
        <Follow
          onAsk={(next, first) => {
            // A page that opens filtered starts over with its filters on. It shouldn't be seen taking things away.
            if (String(next) !== String(asked)) setState({ asked: next, turn: first ? turn + 1 : turn });
          }}
        />
      )}
      <div data-by-address className="contents">
        <Fragment key={turn}>{children}</Fragment>
      </div>
    </Asked>
  );
}

function Follow({ onAsk }: { onAsk: (asked: Address, first: boolean) => void }) {
  const params = useSearchParams();
  const first = useRef(true);
  const tell = useRef(onAsk);
  useLayoutEffect(() => {
    tell.current = onAsk;
  });
  useLayoutEffect(() => {
    delete document.documentElement.dataset.asked;
    tell.current(params, first.current);
    first.current = false;
  }, [params]);
  return null;
}
