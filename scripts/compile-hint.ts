import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Runs after "next build". Puts Chrome's explicit compile hint at the top of the files every page
 * starts with. Their functions are all called while the page starts, so Chrome can compile them on
 * another thread during the download and not on the main one at the moment they're called.
 * To other browsers it's a comment. https://developer.chrome.com/blog/explicit-compile-hints
 */
const HINT = "//# allFunctionsCalledOnLoad\n";
const build = path.join(process.cwd(), ".next");

const { rootMainFiles } = JSON.parse(readFileSync(path.join(build, "build-manifest.json"), "utf8")) as { rootMainFiles: string[] };
for (const name of rootMainFiles) {
  const file = path.join(build, name);
  const code = readFileSync(file, "utf8");
  if (!code.startsWith(HINT)) writeFileSync(file, HINT + code);
}
console.log(`Compile hint added to ${rootMainFiles.length} files.`);
