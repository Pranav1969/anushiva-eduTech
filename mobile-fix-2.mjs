// Run from project root: node mobile-fix-2.mjs   (after mobile-fix.mjs; all-or-nothing)
import fs from "node:fs";
const dir = "src/app/student/components/";
const add = (find, classes) => [find, `${find} ${classes}`];

const edits = {
  "SectionTestBrowser.tsx": [
    add("2xl:grid-cols-6 gap-3.5", "max-sm:grid-cols-1 max-sm:gap-3"),
    add("p-4 pt-1 border-t", "max-sm:p-2.5"),
    add("font-semibold truncate", "max-sm:whitespace-normal max-sm:line-clamp-2"),
    ["truncate`}>{chapter.name}", "truncate max-sm:whitespace-normal`}>{chapter.name}"],
  ],
  "TestCard.tsx": [
    add("h-full min-h-[180px] p-3.5", "max-sm:min-h-0 max-sm:p-4"),
    add("justify-center gap-1.5 py-3", "max-sm:py-2.5"),
    add("line-clamp-2 min-h-[2.1rem]", "max-sm:text-[15px] max-sm:min-h-0 max-sm:line-clamp-3"),
    add("h-5 text-[8px]", "max-sm:h-6 max-sm:text-[10px]"),
    add("h-8 w-full rounded-lg", "max-sm:h-11 max-sm:text-xs"),
  ],
  "SectionTabs.tsx": [
    ["max-sm:grid max-sm:grid-cols-2 max-sm:overflow-visible", "max-sm:flex-wrap max-sm:overflow-visible"],
    ["max-sm:text-[10px]", "max-sm:text-[11px] max-sm:grow max-sm:basis-[45%]"],
    add("max-sm:flex-1 max-sm:text-left", "max-sm:max-w-none"),
  ],
  "RevisionNotesTree.tsx": [
    // subject pills on one row, language and theme controls on the next
    add("p-1 rounded-xl border sticky top-0 z-30 shrink-0", "max-sm:flex-col max-sm:items-stretch max-sm:gap-2 max-sm:p-2"),
    add("px-3 py-1 text-xs font-bold tracking-tight rounded-lg", "max-sm:py-2.5 max-sm:shrink-0"),
    ['<div className="flex items-center gap-1.5 shrink-0">', '<div className="flex items-center gap-1.5 shrink-0 max-sm:justify-between">'],
    add("p-2.5 flex items-center justify-between gap-4", "max-sm:flex-wrap max-sm:gap-2"),
    // the page scrolls naturally instead of being squeezed into one screen
    add("h-[calc(100vh-140px)] lg:grid-cols-4", "max-sm:h-auto"),
    add("overflow-hidden h-full flex flex-col space-y-2", "max-sm:h-auto max-sm:overflow-visible"),
    add("flex-grow overflow-y-auto pr-0.5", "max-sm:overflow-visible"),
    // topic list on top, reading area full width below
    add("border-t flex h-[620px]", "max-sm:flex-col max-sm:h-auto"),
    add("ease-in-out shrink-0 h-full select-none", "max-sm:!w-full max-sm:!h-auto max-sm:max-h-52 max-sm:!opacity-100 max-sm:!p-2 max-sm:!pointer-events-auto max-sm:border-r-0 max-sm:border-b"),
    add("absolute top-1/2 -translate-y-1/2 z-20", "max-sm:hidden"),
    add("px-2 py-1.5 rounded-md text-[11px] font-medium", "max-sm:py-2.5 max-sm:text-[13px] max-sm:shrink-0"),
    add("p-4 md:p-5 flex flex-col scrollbar-thin h-full", "max-sm:!w-full max-sm:!h-auto max-sm:overflow-visible max-sm:p-3"),
    add("flex items-center justify-between border-b ${nt.b100} pb-2", "max-sm:flex-col max-sm:items-start max-sm:gap-2"),
    add("tracking-wide p-4 rounded-xl border select-text", "max-sm:p-3 max-sm:text-[15px]"),
    // Guruji opens full screen from a floating button
    ['const [studentId, setStudentId] = useState<string>("");', 'const [studentId, setStudentId] = useState<string>("");\n  const [guruOpen, setGuruOpen] = useState(false); // phones only'],
    ['if (typeof window !== "undefined" && window.innerWidth < 1024) {', 'setGuruOpen(true);\n    if (typeof window !== "undefined" && window.innerWidth < 1024) {'],
    ["const loc = locateTopic(topicId);", "setGuruOpen(false);\n    const loc = locateTopic(topicId);"],
    ['<div id="guruji-desk" className="h-full min-h-[480px] relative transition-all duration-300 lg:col-span-1 block">',
`<button type="button" onClick={() => setGuruOpen(true)} className="sm:hidden fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-xl">
        <Sparkles className="w-4 h-4" /> Ask Guruji
      </button>
      <div id="guruji-desk" data-open={guruOpen} className="h-full min-h-[480px] relative transition-all duration-300 lg:col-span-1 block max-sm:hidden max-sm:data-[open=true]:flex max-sm:flex-col max-sm:fixed max-sm:inset-0 max-sm:z-[60] max-sm:h-[100dvh] max-sm:min-h-0 max-sm:bg-[#0A0D16] max-sm:[&>div]:!h-auto max-sm:[&>div]:!flex-1 max-sm:[&>div]:!min-h-0 max-sm:[&>div]:!rounded-none">
        <button type="button" onClick={() => setGuruOpen(false)} className="sm:hidden shrink-0 py-3 text-sm font-bold text-amber-400">← Back to notes</button>`],
  ],
};

const out = [], problems = [];
for (const [name, list] of Object.entries(edits)) {
  const file = dir + name;
  const original = fs.readFileSync(file, "utf8");
  if (original.includes(list[0][1])) { console.log("Already done:", name); continue; }
  let text = original;
  for (const [find, to] of list) {
    if (!text.includes(find)) problems.push(`${name}: ${find}`);
    else text = text.split(find).join(to);
  }
  out.push([file, original, text]);
}
if (problems.length) { console.error("Nothing was changed:\n" + problems.join("\n")); process.exit(1); }
for (const [file, original, text] of out) { fs.writeFileSync(file + ".bak2", original); fs.writeFileSync(file, text); console.log("Patched:", file); }
