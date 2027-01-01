//src\app\admin\translations\page.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/utils/supabase";

const FIELDS: Record<string, string[]> = {
  tests: ["test_name"],
  content_blocks: ["title", "paragraph_text"],
  questions: ["question_text", "option_a", "option_b", "option_c", "option_d", "option_e", "explanation", "shortcut_explanation"],
};
const HEADING: Record<string, string> = { tests: "Test name", content_blocks: "Passage", questions: "Question" };
const BOX = "w-full rounded border border-slate-600 bg-slate-900 p-2 text-sm text-slate-100 placeholder-slate-500";

export default function Translations() {
  const [tests, setTests] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [bulk, setBulk] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState("");
  const [perFile, setPerFile] = useState(25);
  const [onlyMissing, setOnlyMissing] = useState(false);

  useEffect(() => {
    supabase.from("tests").select("id, test_name").is("owner_student_id", null).order("created_at", { ascending: false })
      .then((r) => { setTests(r.data || []); if (r.error) setMsg(r.error.message); });
  }, []);

  async function load(id: string) {
    setRows([]); setBulk(""); setMsg("");
    if (!id) return;
    setBusy(true);
    const out: any[] = [];
    for (const [table, fields] of Object.entries(FIELDS)) {
      const { data, error } = await supabase.from(table).select(["id", "i18n", ...fields].join(","))
        .eq(table === "tests" ? "id" : "test_id", id).order("created_at");
      if (error) { setMsg(error.message); setBusy(false); return; }
      (data as any[]).forEach((r) => out.push({
        table, id: r.id, en: Object.fromEntries(fields.filter((f) => r[f]).map((f) => [f, r[f]])),
        hi: r.i18n?.hi || {}, mr: r.i18n?.mr || {},
      }));
    }
    setRows(out); setBusy(false);
  }

  const edit = (id: string, lang: "hi" | "mr", field: string, value: string) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [lang]: { ...r[lang], [field]: value } } : r)));

  async function save() {
    setBusy(true); setMsg("Saving...");
    let saved = 0;
    for (const r of rows) {
      const { data, error } = await supabase.from(r.table).update({ i18n: { hi: r.hi, mr: r.mr } }).eq("id", r.id).select("id");
      if (error || !data?.length) {
        setMsg(`Saved ${saved} of ${rows.length}. ${error?.message || "Update blocked: check the Supabase update policy."}`);
        setBusy(false); return;
      }
      saved++;
    }
    setMsg(`Saved all ${saved} items.`); setBusy(false);
  }

  // Supabase returns at most 1000 rows per request, so read in pages
  async function fetchAll(table: string, columns: string) {
    const all: any[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from(table).select(columns).order("created_at").order("id").range(from, from + 999);
      if (error) throw error;
      all.push(...(data as any[]));
      if (data.length < 1000) return all;
    }
  }

  async function downloadAll() {
    setBusy(true); setMsg("Preparing files...");
    try {
      const ids = new Set(tests.map((t) => t.id));
      const items: any[] = [];
      for (const [table, fields] of Object.entries(FIELDS)) {
        const data = await fetchAll(table, ["id", "i18n", ...(table === "tests" ? [] : ["test_id"]), ...fields].join(","));
        data.filter((r) => ids.has(table === "tests" ? r.id : r.test_id)).forEach((r) => items.push({
          table, id: r.id, en: Object.fromEntries(fields.filter((f) => r[f]).map((f) => [f, r[f]])),
          hi: r.i18n?.hi || {}, mr: r.i18n?.mr || {},
        }));
      }
      const todo = onlyMissing ? items.filter((r) => !Object.keys(r.hi).length || !Object.keys(r.mr).length) : items;
      for (let i = 0; i < todo.length; i += perFile) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(todo.slice(i, i + perFile), null, 2)], { type: "application/json" }));
        a.download = `translate-part-${i / perFile + 1}.json`;
        a.click();
        await new Promise((done) => setTimeout(done, 400));
        URL.revokeObjectURL(a.href);
      }
      setMsg(`${todo.length} items in ${Math.ceil(todo.length / perFile)} files.`);
    } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }

  // Saves straight to the database, for any number of tests. New text replaces old text.
  async function importTexts(sources: { name: string; text: string }[]) {
    setBusy(true);
    let saved = 0;
    const problems: string[] = [];
    for (const src of sources) {
      let items: any[];
      try {
        items = JSON.parse(src.text.trim().replace(/^```(json)?|```$/g, ""));
        if (!Array.isArray(items)) throw new Error("it must be a list starting with [");
      } catch (e: any) { problems.push(`${src.name}: not valid JSON, it may be cut off (${e.message})`); continue; }
      for (const item of items) {
        const next: any = {};
        if (item.hi && Object.keys(item.hi).length) next.hi = item.hi;
        if (item.mr && Object.keys(item.mr).length) next.mr = item.mr;
        if (!FIELDS[item.table] || !Object.keys(next).length) continue;
        const old = await supabase.from(item.table).select("i18n").eq("id", item.id).maybeSingle();
        if (!old.data) { problems.push(`${src.name}: id ${item.id} not found`); continue; }
        const { error } = await supabase.from(item.table).update({ i18n: { ...(old.data as any).i18n, ...next } }).eq("id", item.id);
        if (error) problems.push(`${src.name}: ${error.message}`);
        else setMsg(`Saved ${++saved} items...`);
      }
    }
    setMsg(`Saved ${saved} items. ${problems.slice(0, 3).join(" | ")}`);
    setRows([]); setPicked(""); setBusy(false);
  }

  const clearLang = (lang: "hi" | "mr") => {
    setRows((prev) => prev.map((r) => ({ ...r, [lang]: {} })));
    setMsg("Boxes emptied. Click Save translations to remove the old text.");
  };

  let questionNo = 0;
  return (
    <main className="min-h-screen bg-slate-950 p-4 pb-28 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-4">
        <Link href="/admin" className="text-sm text-indigo-300">← Back to Dashboard</Link>
        <h1 className="text-xl font-bold">Test translations</h1>
        <select className={BOX} value={picked} onChange={(e) => { setPicked(e.target.value); load(e.target.value); }} disabled={busy}>
          <option value="">Choose a test ({tests.length} found)</option>
          {tests.map((t) => <option key={t.id} value={t.id}>{t.test_name}</option>)}
        </select>

        <details className="space-y-3 rounded border border-slate-700 p-3">
          <summary className="cursor-pointer text-sm font-bold">Translate all tests at once</summary>
          <div className="flex flex-wrap items-center gap-3 pt-3 text-sm">
            <span>1. Items per file</span>
            <input type="number" min={1} className="w-20 rounded border border-slate-600 bg-slate-900 p-1" value={perFile} onChange={(e) => setPerFile(Math.max(1, Number(e.target.value) || 1))} />
            <label className="flex items-center gap-1"><input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} /> Only untranslated</label>
            <button disabled={busy} className="rounded bg-slate-700 px-3 py-1" onClick={downloadAll}>Download files</button>
          </div>
          <label className="block pt-3 text-sm">2. Upload translated files (you can select many)
            <input type="file" accept=".json,.txt" multiple disabled={busy} className="mt-1 block"
              onChange={async (e) => {
                const input = e.target;
                const files = Array.from(input.files || []);
                await importTexts(await Promise.all(files.map(async (f) => ({ name: f.name, text: await f.text() }))));
                input.value = "";
              }} />
          </label>
          <p className="pt-3 text-sm">Or paste the text here:</p>
          <textarea className={`${BOX} h-48 font-mono`} value={bulk} onChange={(e) => setBulk(e.target.value)} />
          <button disabled={busy || !bulk.trim()} className="rounded bg-slate-700 px-3 py-1 text-sm" onClick={() => importTexts([{ name: "Pasted text", text: bulk }])}>Save pasted text</button>
        </details>

        {rows.length > 0 && (
          <div className="flex gap-2 text-sm">
            <button className="rounded bg-red-900 px-3 py-1" onClick={() => clearLang("hi")}>Clear all Hindi</button>
            <button className="rounded bg-red-900 px-3 py-1" onClick={() => clearLang("mr")}>Clear all Marathi</button>
          </div>
        )}

        {rows.map((r) => (
          <section key={r.id} className="space-y-3 rounded-lg border border-slate-700 bg-slate-900/50 p-4">
            <h2 className="font-semibold text-indigo-300">{HEADING[r.table]} {r.table === "questions" ? ++questionNo : ""}</h2>
            {Object.entries(r.en).map(([field, english]) => (
              <div key={field} className="grid gap-2 md:grid-cols-3">
                <div className="whitespace-pre-wrap text-sm">
                  <span className="block text-xs text-slate-400">{field.replace(/_/g, " ")}</span>{String(english)}
                </div>
                {(["hi", "mr"] as const).map((lang) => (
                  <textarea key={lang} lang={lang} rows={2} className={BOX} placeholder={lang === "hi" ? "हिन्दी" : "मराठी"}
                    value={r[lang][field] || ""} onChange={(e) => edit(r.id, lang, field, e.target.value)} />
                ))}
              </div>
            ))}
          </section>
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-slate-700 bg-slate-900 p-3">
        <div className="mx-auto flex max-w-6xl items-center gap-4">
          <button onClick={save} disabled={busy || !rows.length} className="rounded bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Save translations</button>
          <p className="text-sm">{msg}</p>
        </div>
      </div>
    </main>
  );
}