"use client";

import Link from "next/link";
import { useState } from "react";
import { firstWish, wishQuery, type FinderHoney, type Wish } from "@/lib/finder";
import { FinderResults, WishSentence } from "./finder";

export function HomeFinder({ honeys }: { honeys: FinderHoney[] }) {
  const [wish, setWish] = useState<Wish>(firstWish);
  return (
    <section className="section shell" aria-labelledby="finder">
      <h2 id="finder" className="sr-only">
        Find your honey
      </h2>
      <WishSentence wish={wish} onChange={setWish} className="mb-8 text-d2 leading-[1.35]! md:mb-12" />
      <FinderResults honeys={honeys} wish={wish} />
      <Link href={`/find?${wishQuery(wish)}`} className="textlink mt-8 inline-block py-1">
        Compare all {honeys.length} honeys
      </Link>
    </section>
  );
}
