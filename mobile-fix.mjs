// Run from project root: node mobile-fix.mjs
// Only adds "max-sm:" classes, which apply below 640px wide. All-or-nothing, keeps .bak copies.
import fs from "node:fs";
import path from "node:path";

const edits = {
  "DashboardHeader.tsx": [
    ["relative p-6 md:p-8 rounded-2xl border shadow-xl overflow-hidden flex flex-col", "max-sm:p-4 max-sm:gap-3"],
    ["inline-flex items-center gap-2 px-3 py-1 border", "max-sm:text-[9px] max-sm:px-2"],
    ["text-2xl md:text-3xl font-extrabold", "max-sm:text-xl max-sm:break-words"],
    ["text-xs md:text-sm leading-relaxed", "max-sm:line-clamp-2"],
    ["flex items-center gap-3 p-3 rounded-xl border w-full md:w-auto", "max-sm:p-2.5"],
    ["group flex items-center gap-2 rounded-lg text-left", "max-sm:min-w-0 max-sm:flex-1"],
    ["text-xs font-bold leading-none", "max-sm:truncate max-sm:max-w-[140px] max-sm:leading-tight"],
    ["p-2 border rounded-lg transition-all active:scale-95", "max-sm:p-3"],
  ],
  "LinkedTestBox.tsx": [
    ["mt-5 p-4 rounded-2xl border flex flex-col", "max-sm:p-3"],
    ["text-xs font-semibold truncate", "max-sm:whitespace-normal max-sm:line-clamp-2"],
    ["flex items-center gap-2 shrink-0", "max-sm:w-full"],
    ["h-9 border rounded-lg px-3", "max-sm:h-11 max-sm:px-4"],
    ["h-9 text-xs font-bold px-4 rounded-lg bg-amber-500/15", "max-sm:h-11 max-sm:flex-1 max-sm:justify-center"],
    ["h-9 bg-indigo-600 hover:bg-indigo-700", "max-sm:h-11 max-sm:flex-1"],
  ],
  // on phones this becomes a sheet that slides up from the bottom and can scroll
  "PlanUpgradeModal.tsx": [
    ["fixed inset-0 z-50 flex items-center justify-center p-4", "max-sm:items-end max-sm:p-0"],
    ["relative w-full max-w-md overflow-hidden", "max-sm:rounded-b-none max-sm:max-h-[90dvh] max-sm:overflow-y-auto max-sm:p-5 max-sm:space-y-4"],
    ["absolute top-4 right-4", "max-sm:p-2.5"],
    ["font-bold uppercase tracking-wider py-3 px-4", "max-sm:py-3.5"],
  ],
  // on phones all sections show in two columns, with no sideways scrolling
  "SectionTabs.tsx": [
    ["flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x", "max-sm:grid max-sm:grid-cols-2 max-sm:overflow-visible"],
    ["px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wide", "max-sm:min-w-0 max-sm:px-2.5 max-sm:gap-1.5 max-sm:text-[10px]"],
    ["truncate max-w-[180px]", "max-sm:flex-1 max-sm:text-left"],
  ],
  "ShareTestButton.tsx": [["disabled:opacity-60", "max-sm:min-h-9 max-sm:min-w-9"]],
  "StatsCards.tsx": [
    ["grid grid-cols-2 lg:grid-cols-4 gap-4", "max-sm:gap-2"],
    ["border p-4 rounded-xl flex items-center gap-3", "max-sm:p-2.5 max-sm:gap-2 max-sm:min-w-0"],
    ["text-[9px] uppercase font-bold tracking-wider", "max-sm:tracking-normal max-sm:leading-tight"],
    ["text-base font-black", "max-sm:text-sm"],
    ["p-2 rounded-lg border", "max-sm:p-1.5 max-sm:shrink-0"],
  ],
};

const all = fs.readdirSync("src", { recursive: true }).map((f) => path.join("src", String(f)));
const out = [], problems = [];
for (const [name, list] of Object.entries(edits)) {
  const hits = all.filter((f) => path.basename(f) === name);
  if (hits.length !== 1) { problems.push(`${name}: found ${hits.length} files`); continue; }
  const original = fs.readFileSync(hits[0], "utf8");
  if (original.includes("max-sm:")) { console.log("Skipped, already has mobile styles:", hits[0]); continue; }
  let text = original;
  for (const [find, add] of list) {
    if (!text.includes(find)) problems.push(`${name}: ${find}`);
    else text = text.split(find).join(`${find} ${add}`);
  }
  out.push([hits[0], original, text]);
}
if (problems.length) { console.error("Nothing was changed:\n" + problems.join("\n")); process.exit(1); }
for (const [file, original, text] of out) { fs.writeFileSync(file + ".bak", original); fs.writeFileSync(file, text); console.log("Patched:", file); }
