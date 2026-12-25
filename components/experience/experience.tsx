"use client";

/* eslint-disable @next/next/no-img-element -- next/image would serve copies from our own address. These load from their originals. */

import { useEffect, useRef } from "react";
import Link from "next/link";
import styles from "./experience.module.css";
import { startStory } from "./story";

const from = (file: string) =>
  `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F${file}.png&w=2048&q=85`;
const WATER =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261123_070127_46bf2fe6-4037-462d-aa6a-55d52b357a2d.mp4";

/** Each round photo is a quarter of one of two sheets. */
type Quarter = [sheet: "s1" | "s2", corner: "tl" | "tr" | "bl" | "br"];

const nav = [
  { href: "#home", scene: 0, label: "Home" },
  { href: "#products", scene: 1, label: "Products" },
  { href: "#about", scene: 2, label: "About" },
  { href: "#reviews", scene: 2, label: "Reviews" },
  { href: "#contact", scene: 3, label: "Contact" },
];
const ingredients: { photo: Quarter; name: string; line: string }[] = [
  { photo: ["s1", "tl"], name: "Wild Acacia", line: "Floral & light" },
  { photo: ["s1", "tr"], name: "Lavender", line: "Calms and soothes" },
  { photo: ["s1", "bl"], name: "Honeycomb", line: "Seals in the flavor" },
  { photo: ["s1", "br"], name: "Bee Pollen", line: "Protein & Zinc" },
  { photo: ["s2", "tl"], name: "Bee Resin", line: "Supports your defences" },
];
const benefits: { photo: Quarter; title: string; text: string }[] = [
  { photo: ["s2", "tr"], title: "Clean Energy", text: "Natural sugars give steady energy that lasts all through the day." },
  { photo: ["s2", "bl"], title: "Soothes Throat", text: "One warm spoonful coats and calms a dry, tired throat." },
  { photo: ["s2", "br"], title: "Raw & Unfiltered", text: "Never heated or filtered, so each enzyme and pollen grain is kept." },
];

function Disc({ photo: [sheet, corner] }: { photo: Quarter }) {
  return (
    <div className={styles.disc}>
      <i className={`${styles[sheet]} ${styles[corner]}`} />
    </div>
  );
}

/**
 * One jar, four scenes. The markup renders on the server; story.ts moves it. The ids are how
 * story.ts finds its parts, and data-go on a link names the scene it opens.
 */
export function Experience({ className }: { className: string }) {
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = document.documentElement;
    page.classList.add(styles.lock);
    const stop = startStory(stage.current!);
    return () => {
      stop();
      page.classList.remove(styles.lock);
    };
  }, []);

  return (
    <main ref={stage} id="stage" data-intro="" className={`${styles.stage} ${className}`}>
      <nav id="nav" className={styles.nav} aria-label="Main">
        {nav.map((l) => (
          <a key={l.label} href={l.href} data-go={l.scene}>
            {l.label}
          </a>
        ))}
        <Link href="/shop">Shop</Link>
      </nav>

      <section id="hero" className={`${styles.layer} ${styles.hero}`} aria-label="Dastranj raw honey">
        <div id="heroFrame" className={styles.frame}>
          <img id="plate" alt="" draggable={false} fetchPriority="high" src={from("hf_20261123_060932_bb1e06e4-8bd5-45a0-b4a4-24854cffb528")} />
          {/* Two copies of one clip, crossfaded into a loop. */}
          <video id="waterA" muted playsInline preload="none" tabIndex={-1} aria-hidden="true" src={WATER} />
          <video id="waterB" muted playsInline preload="none" tabIndex={-1} aria-hidden="true" src={WATER} />
        </div>
        <h1 id="mark" className={styles.mark}>
          DASTRANJ
        </h1>
      </section>

      <section id="ingr" className={`${styles.layer} ${styles.ingr}`} aria-label="Ingredients">
        {ingredients.map((i) => (
          <div key={i.name} className={styles.chip}>
            <div className={styles.inner}>
              <Disc photo={i.photo} />
              <b>{i.name}</b>
              <span>{i.line}</span>
            </div>
          </div>
        ))}
      </section>

      <section id="bene" className={`${styles.layer} ${styles.bene}`} aria-label="Benefits">
        <div id="rows" className={styles.rows}>
          {benefits.map((b) => (
            <div key={b.title} className={styles.row}>
              <Disc photo={b.photo} />
              <div>
                <h2>{b.title}</h2>
                <p>{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="scene" className={`${styles.layer} ${styles.scene}`} aria-label="From the hive">
        <div className={styles.frame}>
          <img alt="" draggable={false} src={from("hf_20261123_060933_bddedf90-ba56-477b-9c32-901bc025bdb0")} />
        </div>
        <div id="cta" className={styles.cta}>
          <h2>
            FROM THE HIVE,
            <br />
            STRAIGHT TO YOU.
          </h2>
          <div>
            <a href="#home" data-go={0}>
              Discover
            </a>
          </div>
        </div>
      </section>

      {/* story.ts cuts these two out of their pictures and sets the source. */}
      <img id="jar" className={styles.jar} alt="Jar of Dastranj raw honey with a wooden lid" draggable={false} />
      <img id="hand" className={styles.hand} alt="" draggable={false} />
    </main>
  );
}
