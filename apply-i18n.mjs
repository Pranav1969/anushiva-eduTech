// Run from project root: node apply-i18n.mjs   (all-or-nothing, keeps .bak copies)
import fs from "node:fs";
const imp = (names) => `\nimport { ${names} } from "@/utils/i18n";`;
const label = (s) => [s, s.replace(/(>\s*)([A-Z][A-Za-z&. ]*[A-Za-z.])(?=\s*<)/, (_, a, m) => `${a}{tr("${m}")}`)];

const files = {
"src/app/student/numerical-ability/page.tsx": [
  [`import { useQuestionTimeTracker } from "../components/useQuestionTimeTracker";`, (m) => m + imp("useLang, useNames, localize, LanguageToggle, type I18n")],
  [`const [examLanguage, setExamLanguage] = useState<"english" | "hindi">("english");`, `const { lang, tr } = useLang();\n  const nm = useNames(questions);`],
  [`image_url: string | null; } | null;`, `image_url: string | null; i18n?: I18n; } | null;\n  i18n?: I18n;`],
  [`topic_id, content_blocks(title, paragraph_text, image_url)`, `topic_id, i18n, content_blocks(title, paragraph_text, image_url, i18n)`],
  [/<div className="flex items-center gap-1 bg-\[#2b2b36\][\s\S]*?<\/select>\s*<\/div>/, `<LanguageToggle />`],
  [`const activeBlockCtx = currentQuestion?.content_blocks;`, `const shown = localize(currentQuestion, lang);\n  const activeBlockCtx = localize(currentQuestion?.content_blocks, lang);`],
  [/\{activeBlockCtx\.paragraph_text\}\s*<\/p>/, (m) => m + `\n                  {activeBlockCtx.image_url && <img src={activeBlockCtx.image_url} alt="Chart or figure for this question" className="max-w-full h-auto mx-auto" />}`],
  [`{currentQuestion.question_text}`, `{shown?.question_text}`],
  [`{targetOptionStringVal}</span>`, "{(shown as any)?.[`option_${key}`]}</span>"],
  [`{testMeta?.test_name ||`, `{localize(testMeta, lang)?.test_name ||`],
  [`{secName} </button>`, `{nm.section(secName)}\n              </button>`],
  [`Section: {uniqueSections[activeSectionIdx]} &gt; Question No.`, `{nm.section(uniqueSections[activeSectionIdx])} &gt; {tr("Question No.")}`],
  [`<span>Correct: <span`, `<span>{tr("Correct")}: <span`],
  [`<span>Negative: <span`, `<span>{tr("Negative")}: <span`],
  label(`>Mark for Review & Next</button>`), label(`>Clear Response</button>`),
  label(`<ChevronLeft size={13} /> Back</button>`), label(`<Send size={12} /> Submit Exam</button>`),
  label(`> Retry Submit </button>`),
  [`Next Section <ChevronRight`, `{tr("Next Section")} <ChevronRight`],
  [`Save & Next <ChevronRight`, `{tr("Save & Next")} <ChevronRight`],
  [`<span>Submitting your test... please do not close this window</span>`, `<span>{tr("Submitting your test... please do not close this window")}</span>`],
  [`>Question Palette Matrix</div>`, `>{tr("Question Palette")}</div>`],
  label(`✓</span> Answered</span>`), [`🛈</span> Not Ans</span>`, `🛈</span> {tr("Not Answered")}</span>`],
  label(`0</span> Not Visited</span>`), label(`●</span> Marked</span>`), label(`</span> Ans & Marked for Review</span>`),
  label(`<span className="truncate">Not Visited</span>`), label(`<span className="truncate">Not Answered</span>`),
  label(`<span className="truncate">Answered</span>`), label(`<span className="truncate">Marked</span>`),
],
"src/app/student/deep-analysis/page.tsx": [
  [`import { useTheme } from "../theme/ThemeProvider";`, (m) => m + imp("useLang, useNames, localize, LanguageToggle")],
  [`const [activeNav, setActiveNav] = useState("");`, (m) => m + `\n  const { lang, tr } = useLang();\n  const nm = useNames(qs);`],
  [`select("test_name, section_settings")`, `select("test_name, section_settings, i18n")`],
  [`shortcut_video_url, section,`, `shortcut_video_url, i18n, section,`],
  [`chapterName: tax[i].chapterName,`, `chapterName: nm.name(q.chapter_id, tax[i].chapterName),`],
  [`topicName: tax[i].topicName,`, `topicName: nm.name(q.topic_id, tax[i].topicName),`],
  [`q, } as Row;`, `q: localize(q, lang),\n      } as Row;`],
  [`[qs, bench, log, answers, hasTime]);`, `[qs, bench, log, answers, hasTime, lang, nm]);`],
  [`{r.section.slice(0, 10)} Q{r.no}`, `{nm.section(r.section)} Q{r.no}`],
  [`{r.section} · Q{r.no}`, `{nm.section(r.section)} · Q{r.no}`],
  [`{s} </button>`, `{nm.section(s)}\n                    </button>`],
  [`<span className="font-semibold">{s.sec}</span>`, `<span className="font-semibold">{nm.section(s.sec)}</span>`],
  [`<span className="font-semibold text-[var(--ink)]">{test?.test_name}</span>`, `<span className="font-semibold text-[var(--ink)]">{localize(test, lang)?.test_name}</span>`],
  [`<span className="da-shimmer hidden shrink-0`, (m) => `<LanguageToggle />\n          ` + m],
  [`>{l}</button>`, `>{tr(l)}</button>`],
  ...["Your time on every question", "The topper's route through the paper", "Ego traps", "Coaching notes", "Speed against accuracy",
      "Where you stand, chapter by chapter", "Sectional marks against the field", "Mistake vault", "Question ledger"]
    .map((s) => [`title="${s}"`, `title={tr("${s}")}`]),
],
"src/app/student/components/TestResultDiagnostics.tsx": [
  [`import { useTheme } from "../theme/ThemeProvider";`, (m) => m + imp("useLang, useNames, LanguageToggle")],
  [`const { theme } = useTheme();`, (m) => m + `\n  const { tr } = useLang();\n  const nm = useNames(questions);`],
  [`name: tx.chapterName,`, `name: nm.name(q.chapter_id, tx.chapterName),`],
  [`name: tx.topicName,`, `name: nm.name(q.topic_id, tx.topicName),`],
  [`[questions, answersMatrix]);`, `[questions, answersMatrix, nm]);`],
  [`<div className="space-y-6 antialiased">`, (m) => m + `\n      <LanguageToggle />`],
  [`{tab.label}`, `{tr(tab.label)}`],
],
"src/app/student/components/TestScorecardView.tsx": [
  [`import { useTheme } from "../theme/ThemeProvider";`, (m) => m + imp("useLang, localize, LanguageToggle")],
  [`const { theme } = useTheme();`, (m) => m + `\n  const { lang, tr } = useLang();\n  const reviewQuestions = questions.map((q) => ({ ...localize(q, lang), content_blocks: localize(q.content_blocks, lang) }));`],
  [/<SolutionReviewExamView\s+questions=\{questions\}/, `<SolutionReviewExamView\n            questions={reviewQuestions}`],
  [/<div className=\{`flex items-center gap-1\.5 font-mono text-\[10px\]/, (m) => `<LanguageToggle />\n          ` + m],
  [`{isUrlViewMode ? "Performance Sheet Record" : "Mock Score Verification"}`, `{tr(isUrlViewMode ? "Performance Sheet Record" : "Mock Score Verification")}`],
  [`{isPassed ? 'QUALIFIED' : 'LOW SCORE'}`, `{tr(isPassed ? "QUALIFIED" : "LOW SCORE")}`],
  ...["Back to Mock Dashboard", "Accuracy", "Passed Sectional Target", "Below Target Cutoff", "IBPS Exam Performance Analysis Card", "Correct Score", "Marks", "Total Questions", "Items", "Result Flag", "Negative Impact", "Calculated", "Open deep analysis", "Question-by-Question Solution Review", "Return to Dashboard"].map((s) =>
    [new RegExp(`(>\\s*)${s}(?=\\s*<)`), (_, a) => `${a}{tr("${s}")}`]),
],
"src/app/admin/numerical-ability/page.tsx": [
  [`question_text: item.question || "Untitled Question Item Prompt",`, (m) => m + `\n                i18n: item.hi || item.mr ? { hi: item.hi || {}, mr: item.mr || {} } : {},`],
],
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const toRe = (f) => f instanceof RegExp ? new RegExp(f.source, "g") : new RegExp(f.split(/\s+/).map(esc).join("\\s*"), "g");
const out = [], missing = [];
for (const [path, edits] of Object.entries(files)) {
  const original = fs.readFileSync(path, "utf8");
  if (original.includes("@/utils/i18n") || original.includes("i18n: item.hi")) { console.log("Already patched:", path); continue; }
  let text = original;
  for (const [find, rep] of edits) {
    const re = toRe(find);
    if (!re.test(text)) { missing.push(`${path}: ${find}`); continue; }
    re.lastIndex = 0;
    text = text.replace(re, typeof rep === "function" ? rep : () => rep);
  }
  out.push([path, original, text]);
}
if (missing.length) { console.error("Nothing was changed. Not found:\n" + missing.join("\n")); process.exit(1); }
for (const [path, original, text] of out) { fs.writeFileSync(path + ".bak", original); fs.writeFileSync(path, text); console.log("Patched:", path); }