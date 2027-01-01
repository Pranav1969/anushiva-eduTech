"use client";
// Put at src/utils/i18n.tsx
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { supabase } from "@/utils/supabase";

export type Lang = "en" | "hi" | "mr";
export type I18n = Partial<Record<"hi" | "mr", Record<string, string>>> | null;

const KEY = "anushiva_lang";
let current: Lang | null = null;
const subs = new Set<() => void>();
const read = (): Lang => {
  if (current) return current;
  try { const v = localStorage.getItem(KEY); current = v === "hi" || v === "mr" ? v : "en"; }
  catch { current = "en"; }
  return current;
};
export function setLang(l: Lang) {
  current = l;
  try { localStorage.setItem(KEY, l); } catch {}
  subs.forEach((f) => f());
}

// English text is the key; anything missing simply stays English. [Hindi, Marathi]
const UI: Record<string, [string, string]> = {
  "Back to Mock Dashboard": ["मॉक डैशबोर्ड पर लौटें", "मॉक डॅशबोर्डवर परत जा"],
  "Accuracy": ["सटीकता", "अचूकता"],
  "Performance Sheet Record": ["प्रदर्शन रिकॉर्ड", "कामगिरी नोंद"],
  "Mock Score Verification": ["मॉक स्कोर सत्यापन", "मॉक गुण पडताळणी"],
  "Passed Sectional Target": ["खंड लक्ष्य पूरा", "विभाग लक्ष्य पूर्ण"],
  "Below Target Cutoff": ["लक्ष्य कटऑफ से कम", "लक्ष्य कटऑफपेक्षा कमी"],
  "IBPS Exam Performance Analysis Card": ["IBPS परीक्षा प्रदर्शन विश्लेषण", "IBPS परीक्षा कामगिरी विश्लेषण"],
  "Correct Score": ["प्राप्त अंक", "मिळालेले गुण"],
  "Marks": ["अंक", "गुण"],
  "Total Questions": ["कुल प्रश्न", "एकूण प्रश्न"],
  "Items": ["प्रश्न", "प्रश्न"],
  "Result Flag": ["परिणाम", "निकाल"],
  "QUALIFIED": ["उत्तीर्ण", "पात्र"],
  "LOW SCORE": ["कम स्कोर", "कमी गुण"],
  "Negative Impact": ["ऋणात्मक अंकन", "नकारात्मक गुणांकन"],
  "Calculated": ["शामिल", "समाविष्ट"],
  "Open deep analysis": ["विस्तृत विश्लेषण खोलें", "सविस्तर विश्लेषण उघडा"],
  "Question-by-Question Solution Review": ["प्रश्नवार हल समीक्षा", "प्रश्ननिहाय उत्तर आढावा"],
  "Return to Dashboard": ["डैशबोर्ड पर लौटें", "डॅशबोर्डवर परत जा"],
  "Question No.": ["प्रश्न संख्या", "प्रश्न क्रमांक"],
  "Correct": ["सही", "बरोबर"], "Negative": ["ऋणात्मक", "नकारात्मक"],
  "Wrong": ["गलत", "चूक"], "Skipped": ["छोड़े गए", "सोडलेले"], "All": ["सभी", "सर्व"],
  "Mark for Review & Next": ["समीक्षा हेतु चिह्नित करें और आगे", "पुनरावलोकनासाठी खूण करा व पुढे"],
  "Clear Response": ["उत्तर हटाएँ", "उत्तर पुसा"], "Back": ["पीछे", "मागे"],
  "Save & Next": ["सहेजें और आगे", "जतन करा व पुढे"], "Next Section": ["अगला खंड", "पुढील विभाग"],
  "Submit Exam": ["परीक्षा जमा करें", "परीक्षा सबमिट करा"], "Retry Submit": ["फिर से जमा करें", "पुन्हा सबमिट करा"],
  "Submitting your test... please do not close this window": ["आपकी परीक्षा जमा हो रही है... यह विंडो बंद न करें", "तुमची परीक्षा सबमिट होत आहे... ही विंडो बंद करू नका"],
  "Question Palette": ["प्रश्न सूची", "प्रश्न सूची"],
  "Answered": ["उत्तर दिया", "उत्तर दिले"], "Not Answered": ["उत्तर नहीं दिया", "उत्तर दिले नाही"],
  "Not Visited": ["नहीं देखा", "पाहिले नाही"], "Marked": ["चिह्नित", "खूण केलेले"],
  "Ans & Marked for Review": ["उत्तर दिया और समीक्षा हेतु चिह्नित", "उत्तर दिले व पुनरावलोकनासाठी खूण"],
  "Reasoning Ability": ["तर्क क्षमता", "तर्कक्षमता"], "Quantitative Aptitude": ["संख्यात्मक अभियोग्यता", "संख्यात्मक अभियोग्यता"],
  "English Language": ["अंग्रेज़ी भाषा", "इंग्रजी भाषा"],
  "Your time on every question": ["हर प्रश्न पर आपका समय", "प्रत्येक प्रश्नावरील तुमचा वेळ"],
  "The topper's route through the paper": ["पेपर में टॉपर का रास्ता", "पेपरमधील टॉपरचा मार्ग"],
  "Ego traps": ["अहं के जाल", "अहंकाराचे सापळे"], "Coaching notes": ["कोचिंग सुझाव", "मार्गदर्शन सूचना"],
  "Speed against accuracy": ["गति बनाम सटीकता", "वेग विरुद्ध अचूकता"],
  "Where you stand, chapter by chapter": ["अध्यायवार आपकी स्थिति", "प्रकरणानुसार तुमचे स्थान"],
  "Sectional marks against the field": ["खंडवार अंक तुलना", "विभागनिहाय गुण तुलना"],
  "Mistake vault": ["गलतियों का संग्रह", "चुकांचा संग्रह"], "Question ledger": ["प्रश्नवार विवरण", "प्रश्नवार तपशील"],
  "Time chart": ["समय चार्ट", "वेळ आलेख"], "Topper route": ["टॉपर मार्ग", "टॉपर मार्ग"], "Coaching": ["कोचिंग", "मार्गदर्शन"],
  "Chapters": ["अध्याय", "प्रकरणे"], "Sectional marks": ["खंडवार अंक", "विभागनिहाय गुण"], "Ledger": ["विवरण", "तपशील"],
  "Time traps": ["समय के जाल", "वेळेचे सापळे"],
  "Section Progress": ["खंड प्रगति", "विभाग प्रगती"], "Subject Balance Tracker": ["विषय संतुलन", "विषय संतुलन"],
  "Top Scoring Chapters": ["सर्वाधिक अंक वाले अध्याय", "सर्वाधिक गुणांची प्रकरणे"],
  "Chapter → Topic Breakdown": ["अध्याय → टॉपिक विवरण", "प्रकरण → घटक तपशील"],
};

export function useLang() {
  const lang = useSyncExternalStore<Lang>(
    (f) => { subs.add(f); return () => { subs.delete(f); }; }, read, () => "en");
  const tr = (s: string) => (lang === "en" ? s : UI[s]?.[lang === "hi" ? 0 : 1] ?? s);
  return { lang, tr };
}

/** Display copy only. Ids and correct_option are never changed. */
export function localize<T>(row: T, lang: Lang): T {
  const src = (row as any)?.i18n?.[lang];
  if (!src) return row;
  const out: any = { ...(row as any) };
  Object.entries(src).forEach(([k, v]) => { if (typeof v === "string" && v.trim()) out[k] = v; });
  return out;
}

/** Chapter / topic / section names from the name_hi and name_mr columns. */
export function useNames(questions: any[]) {
  const { lang, tr } = useLang();
  const [rows, setRows] = useState<Record<string, any>>({});
  const ids = (k: string) => Array.from(new Set(questions.map((q) => q[k]).filter(Boolean))).sort();
  const sig = JSON.stringify([ids("chapter_id"), ids("topic_id"), ids("section_id")]);
  useEffect(() => {
    const lists: string[][] = JSON.parse(sig);
    Promise.all(["notes_chapters", "notes_topics", "notes_sections"].map(async (table, i) =>
      lists[i].length ? (await supabase.from(table).select("id, name_en, name_hi, name_mr").in("id", lists[i])).data || [] : []
    )).then((res) => setRows(Object.fromEntries(res.flat().map((r: any) => [r.id, r]))));
  }, [sig]);
  return useMemo(() => ({
    name: (id: string | null | undefined, fallback: string) => (id && rows[id]?.[`name_${lang}`]) || fallback,
    section: (en: string) => {
      const hit = Object.values(rows).find((r: any) => r.name_en === en) as any;
      return hit?.[`name_${lang}`] || tr(en);
    },
  }), [rows, lang]);
}

export function LanguageToggle() {
  const { lang } = useLang();
  return (
    <div role="group" aria-label="Language" style={{ display: "inline-flex", flexShrink: 0, border: "1px solid #94a3b8", borderRadius: 4, overflow: "hidden" }}>
      {([["en", "English"], ["hi", "हिन्दी"], ["mr", "मराठी"]] as const).map(([code, label]) => (
        <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => setLang(code)}
          style={{ padding: "3px 8px", fontSize: 11, fontWeight: 700, background: lang === code ? "#2563eb" : "transparent", color: lang === code ? "#fff" : "inherit" }}>
          {label}
        </button>
      ))}
    </div>
  );
}
