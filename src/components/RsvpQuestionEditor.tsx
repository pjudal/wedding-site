"use client";

import { useEffect, useState } from "react";
import { isChoiceField, isDisplayField, questionPages, questionTypes, validateQuestions, type Answers, type Question } from "@/lib/rsvp-questions";
import { RsvpQuestionField } from "./RsvpQuestionField";

const input = "rounded-lg border border-dusk-200 bg-white px-3 py-2";
const button = "rounded-lg bg-dusk-700 px-4 py-2 font-semibold text-white disabled:opacity-50";

export function RsvpQuestionEditor() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [status, setStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const pages = preview ? questionPages(questions, answers) : [];

  const [fieldMenu, setFieldMenu] = useState<"field" | "page" | null>(null);

  function addField(type: Question["type"]) {
    const startsPage = fieldMenu === "page";
    setQuestions((current) => [...current, {
      id: crypto.randomUUID(), label: "", type, required: false, options: [], startsPage,
    }]);
    setFieldMenu(null);
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/rsvp/questions", { signal: controller.signal }).then(async (response) => {
      const data: unknown = await response.json();
      if (!response.ok || !validateQuestions(data, false)) throw new Error();
      setQuestions(data);
      setLoaded(true);
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("Couldn’t load the published questions. Reload to try again.");
    });
    return () => controller.abort();
  }, []);

  function update(id: string, patch: Partial<Question>) {
    setQuestions((current) => current.map((question) => question.id === id ? { ...question, ...patch } : question));
    setStatus("");
  }

  function moveField(index: number, delta: -1 | 1) {
    const destination = index + delta;
    if (destination < 0 || destination >= questions.length) return;

    const reordered = [...questions];
    const field = questions[index];
    const neighbor = questions[destination];
    // Page breaks stay at their positions as fields move between pages.
    reordered[index] = { ...neighbor, startsPage: field.startsPage };
    reordered[destination] = { ...field, startsPage: neighbor.startsPage };

    const earlier = new Set<string>();
    for (const question of reordered) {
      if (question.condition && !earlier.has(question.condition.questionId) &&
        questions.some((candidate) => candidate.id === question.condition?.questionId)) {
        setStatus("Move the follow-up after its trigger question, or change its reveal rule first.");
        return;
      }
      earlier.add(question.id);
    }
    setQuestions(reordered);
    setStatus(`Field moved to position ${destination + 1}.`);
  }

  async function uploadImage(id: string, file: File) {
    setBusy(true);
    setStatus("Uploading image…");
    try {
      const response = await fetch("/api/rsvp/images", { method: "POST", body: file });
      const result = await response.json();
      if (!response.ok || typeof result.src !== "string") throw new Error(result.error || "Couldn’t upload the image.");
      update(id, { content: result.src });
      setStatus("Image uploaded. Preview it before publishing.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Couldn’t upload the image.");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (!validateQuestions(questions)) {
      setStatus("Check field labels, content, answer options, and reveal rules. Use a unique Google Sheets column name for each question.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/rsvp/questions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(questions),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setStatus("Questions published.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Couldn’t publish questions.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="space-y-5">
    <h1 className="font-serif text-4xl">RSVP questions</h1>
    <p className="text-dusk-700">Group questions, instructions, images, and QR codes into pages that appear once per invitation when someone accepts. Guests answer the built-in attendance question first. Add any follow-up questions here.</p>
    {loaded && <fieldset disabled={busy} className="space-y-5">
      <button type="button" className="text-sm font-semibold underline" onClick={() => {
        setPreview(!preview);
        setAnswers({});
        setPageIndex(0);
      }}>{preview ? "Back to editor" : "Preview questions"}</button>
      {preview ? (
        <div className="space-y-4">
          {(pages[pageIndex] ?? []).map((question) => <div key={question.id} className="space-y-2 rounded-xl bg-white p-4">
            <p className="font-semibold">{question.label}{question.required && " *"}</p>
            <RsvpQuestionField question={question} value={answers[question.id] ?? []}
              onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))} />
          </div>)}
          {pages.length === 0 && <p>Add a field to preview a page.</p>}
          {pages.length > 0 && <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" className={button} disabled={pageIndex === 0} onClick={() => setPageIndex(pageIndex - 1)}>Back</button>
            <span>Page {pageIndex + 1} of {pages.length}</span>
            <button type="button" className={button} disabled={pageIndex >= pages.length - 1} onClick={() => setPageIndex(pageIndex + 1)}>Next page</button>
          </div>}
        </div>
      ) : <>
        {questions.map((question, index) => {
          const earlier = questions.slice(0, index).filter((candidate) => candidate.options.length);
          const trigger = earlier.find((candidate) => candidate.id === question.condition?.questionId);
          const choice = isChoiceField(question.type);
          const display = isDisplayField(question.type);
          return <fieldset key={question.id} className="grid gap-3 rounded-2xl border border-dusk-200 bg-white p-4">
            <legend className="px-2 font-semibold">Field {index + 1}</legend>
            <label className="grid gap-1">Change field type
              <select className={input} value={question.type} onChange={(event) => {
                const type = event.target.value as Question["type"];
                update(question.id, {
                  type,
                  options: isChoiceField(type) ? question.options : [],
                  required: !isDisplayField(type) && question.required,
                });
                if (!isChoiceField(type) && questions.some((field) => field.condition?.questionId === question.id)) {
                  setStatus("Update the reveal rules for fields that depend on this question before publishing.");
                }
              }}>
                {questionTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              {([-1, 1] as const).map((delta) => (
                <button key={delta} type="button" disabled={index + delta < 0 || index + delta >= questions.length}
                  aria-label={`Move field ${index + 1} ${delta === -1 ? "up" : "down"}`}
                  className="min-h-10 rounded-lg bg-dusk-50 px-3 text-sm font-semibold hover:bg-butter-200 disabled:opacity-50"
                  onClick={() => moveField(index, delta)}>
                  {delta === -1 ? "↑ Move up" : "↓ Move down"}
                </button>
              ))}
            </div>
            {index > 0 && <label className="flex items-center gap-2">
              <input type="checkbox" checked={question.startsPage !== false} onChange={(event) => update(question.id, { startsPage: event.target.checked })} />
              Start on a new page
            </label>}
            <label className="grid gap-1">{display ? "Heading or image description" : "Question text"}
              <input className={input} maxLength={160} value={question.label} onChange={(event) => update(question.id, { label: event.target.value })} />
            </label>
            {!display && <label className="grid gap-1">Google Sheets column
              <input className={input} maxLength={160} value={question.sheetColumn ?? ""}
                placeholder={question.label || "e.g. Travel Plan"}
                onChange={(event) => update(question.id, { sheetColumn: event.target.value })} />
              <span className="text-sm text-dusk-700">Leave blank to use the question text as the column name.</span>
            </label>}
            {choice && <label className="grid gap-1">Answer options, one per line
              <textarea className={input} rows={3} value={question.options.join("\n")} placeholder={"Yes\nNo"}
                onChange={(event) => update(question.id, { options: event.target.value.split("\n") })} />
            </label>}
            {question.type === "image" && <label className="grid gap-1">
              Upload image (PNG, JPEG, or WebP, up to 2 MB)
              <input type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void uploadImage(question.id, file);
              }} />
            </label>}
            {display ? <label className="grid gap-1">
              {question.type === "instructions" ? "Instruction text" : question.type === "image" ? "Image source (upload a file or paste a direct HTTPS image link)" : "Link or text to encode"}
              <textarea className={input} rows={3} maxLength={2000} value={question.content ?? ""}
                onChange={(event) => update(question.id, { content: event.target.value })} />
            </label> : <label className="flex items-center gap-2"><input type="checkbox" checked={question.required}
              onChange={(event) => update(question.id, { required: event.target.checked })} /> Required</label>}
            {(earlier.length > 0 || question.condition) && <label className="grid gap-1">Show when a guest answers
              <select className={input} value={question.condition?.questionId ?? ""} onChange={(event) => {
                const selected = earlier.find((candidate) => candidate.id === event.target.value);
                update(question.id, { condition: selected ? { questionId: selected.id, option: selected.options[0] } : undefined });
              }}>
                <option value="">Always show to attending invitations</option>
                {question.condition && !trigger && <option value={question.condition.questionId}>Select a new trigger question</option>}
                {earlier.map((candidate) => <option value={candidate.id} key={candidate.id}>{candidate.label || "Untitled question"}</option>)}
              </select>
            </label>}
            {trigger && question.condition && <label className="grid gap-1">With this answer
              <select className={input} value={question.condition.option} onChange={(event) => update(question.id, {
                condition: { questionId: trigger.id, option: event.target.value },
              })}>
                {!trigger.options.includes(question.condition.option) && <option value={question.condition.option}>Choose a valid answer</option>}
                {trigger.options.filter(Boolean).map((option, i) => <option key={i}>{option}</option>)}
              </select>
            </label>}
            <button type="button" className="justify-self-start text-sm text-red-800 underline" onClick={() =>
              setQuestions((current) => current.filter((candidate) => candidate.id !== question.id)
                .map((candidate) => candidate.condition?.questionId === question.id ? { ...candidate, condition: undefined } : candidate))
            }>Remove question</button>
          </fieldset>;
        })}
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={questions.length >= 20} className={button} aria-expanded={fieldMenu === "field"} onClick={() => setFieldMenu(fieldMenu === "field" ? null : "field")}>Add field</button>
          <button type="button" disabled={!questions.length || questions.length >= 20} className={button} aria-expanded={fieldMenu === "page"} onClick={() => setFieldMenu(fieldMenu === "page" ? null : "page")}>Add next page</button>
        </div>
        {fieldMenu && <fieldset className="flex flex-wrap gap-2 rounded-xl border border-dusk-200 bg-white p-3">
          <legend className="px-2 text-sm font-semibold">{fieldMenu === "page" ? "First field on the next page" : "Choose a field type"}</legend>
          {([
            ["Question", "short text"],
            ["Plain text / description", "instructions"],
            ["Image", "image"],
            ["QR code", "QR code"],
          ] as const).map(([label, type]) => (
            <button key={type} type="button" className="rounded-lg bg-dusk-50 px-3 py-2 text-sm font-semibold hover:bg-butter-200" onClick={() => addField(type)}>
              {label}
            </button>
          ))}
        </fieldset>}
        <button type="button" disabled={busy} className={button} onClick={() => void publish()}>Publish questions</button>
      </>}
    </fieldset>}
    <p role="status">{status}</p>
  </section>;
}
