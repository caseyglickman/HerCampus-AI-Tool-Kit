/* ---------- TREND SECTION ---------- */
const TOPICS = {
  Culture: ["Entertainment", "Digital", "News"],
  Wellness: ["Mental Health", "Sex & Relationships", "Health"],
  Style: ["Beauty", "Decor", "Fashion"],
  Life: ["Experiences", "Academics", "High School"],
  Career: ["HER20s", "Money", "Work"],
};
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

Object.keys(TOPICS).forEach((c) => $("category").add(new Option(c, c)));
$("category").addEventListener("change", () => {
  const sub = $("subcategory");
  const list = TOPICS[$("category").value] || [];
  sub.length = 0;
  sub.add(new Option(list.length ? "Choose a section" : "Choose a topic first", ""));
  list.forEach((s) => sub.add(new Option(s, s)));
  sub.disabled = !list.length;
});

/* Demo trend generator. Replace with a real API call (see bottom of file). */
function buildTrends({ category, sub, platform, ideas }) {
  const angles = [
    ["What's driving it", `Why is "${sub}" content taking off on ${platform} right now, and who is making it?`],
    ["Campus angle", `How are students on your campus using ${platform} to talk about ${sub.toLowerCase()}?`],
    ["Counter-view", `Who is pushing back on the ${sub.toLowerCase()} trend, and what do they say?`],
    ["Data hook", `Look for a survey, report or platform stat on ${sub.toLowerCase()} to ground the trend in numbers.`],
  ];
  const trends = angles.map(([title, desc]) => ({ title, desc }));
  if (ideas.trim()) {
    trends.unshift({
      title: "Your idea, sharpened",
      desc: `You wrote: "${ideas.trim().slice(0, 140)}". Ask: what is new about this now, who is affected, and who can you interview?`,
    });
  }
  return trends;
}

$("trend-btn").addEventListener("click", () => {
  const v = { category: $("category").value, sub: $("subcategory").value, platform: $("platform").value, ideas: $("ideas").value };
  if (!v.category || !v.sub || !v.platform) {
    $("trend-error").textContent = "Pick a topic, a section and a platform to continue.";
    return;
  }
  $("trend-error").textContent = "";
  $("trend-results").innerHTML =
    `<div class="result"><h3>Story angles: ${esc(v.category)} / ${esc(v.sub)} on ${esc(v.platform)}</h3>` +
    buildTrends(v).map((t) => `<div class="trend"><strong>${esc(t.title)}</strong><span>${esc(t.desc)}</span></div>`).join("") +
    `</div>`;
});

/* ---------- DRAFT FEEDBACK SECTION ---------- */
const STAGE_NOTES = {
  1: "First draft: we'll look for places to add history, data and other perspectives.",
  2: "Second draft: we'll ask questions about structure and where to add detail.",
  3: "Third draft: we'll ask final questions about structure and detail before you send it to an editor.",
};
const stage = () => document.querySelector('input[name="stage"]:checked').value;
const updateNote = () => ($("stage-note").textContent = STAGE_NOTES[stage()]);
document.querySelectorAll('input[name="stage"]').forEach((r) => r.addEventListener("change", updateNote));
updateNote();

const words = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);
$("draft").addEventListener("input", () => ($("count").textContent = `${words($("draft").value)} words`));

function analyze(text) {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const lower = text.toLowerCase();
  return {
    paras, sentences,
    first: paras[0] || "",
    last: paras[paras.length - 1] || "",
    hasNumbers: /\b\d+(\.\d+)?(%|\s?percent)?\b/.test(text),
    hasYears: /\b(19|20)\d{2}\b/.test(text),
    hasHistory: /(histor|decade|years ago|since the|used to|traditionally|origin)/.test(lower),
    quotes: (text.match(/[“"][^”"]{15,}[”"]/g) || []).length,
    hasAlt: /(however|critics|on the other hand|others (say|argue)|but some|opponents|disagree)/.test(lower),
    firstPerson: /\b(i|me|my|we|our)\b/i.test(text),
    longParas: paras.filter((p) => words(p) > 130),
    longSentences: sentences.filter((s) => words(s) > 38),
    vague: (lower.match(/\b(many|some|a lot of|lots of|most people|everyone|studies show|experts say)\b/g) || []),
  };
}

function firstDraft(a) {
  const hist = [], data = [], persp = [];
  if (!a.hasHistory && !a.hasYears) hist.push("Nothing here tells readers how we got to this moment. What happened 5, 10 or 20 years ago that explains it?");
  hist.push("Could a short timeline or a past example help a first-year student understand why this matters now?");
  if (!a.hasNumbers) data.push("There are no numbers yet. Look for a survey, a campus statistic or a report you can cite.");
  else data.push("You include some numbers. Is each one attributed to a named source, and is it recent?");
  a.vague.slice(0, 3).forEach((w) => data.push(`You use "${w}". Can you replace it with a specific figure or a named person?`));
  if (a.quotes < 2) persp.push(`You have ${a.quotes} direct quote${a.quotes === 1 ? "" : "s"}. Aim for at least two voices beyond your own, ideally from different backgrounds.`);
  if (!a.hasAlt) persp.push("We don't see an opposing or complicating view. Who might disagree, and what would they say?");
  persp.push("Whose experience is missing? Think about students who are not on your campus, in your friend group or in your major.");
  return [["Historical context", hist], ["Data and evidence", data], ["Alternative perspectives", persp]];
}

function laterDraft(a, n) {
  const structure = [], detail = [];
  structure.push(`Your first paragraph is ${words(a.first)} words. Does it tell readers what happened, who it affects and why it matters now?`);
  structure.push("If a reader stopped after paragraph two, what would they know? What should be moved up?");
  a.longParas.forEach((p) => structure.push(`The paragraph starting "${p.slice(0, 40)}..." is long. Is it making one point or several?`));
  a.longSentences.slice(0, 2).forEach((s) => structure.push(`Can you split this sentence? "${s.slice(0, 50)}..."`));
  structure.push(`Does your ending (${words(a.last)} words) say something new, or repeat the intro? What should readers do or think next?`);
  if (a.firstPerson) structure.push("You use first person. Is your voice helping the reader here, or is it standing in for reporting?");
  detail.push("Which sentence could a reader picture? Where could a scene, a sensory detail or a specific moment replace a summary?");
  if (a.quotes) detail.push("For each quote, does it add emotion or insight, or just repeat what you already wrote?");
  detail.push("What question would a skeptical reader ask after each section? Have you answered it?");
  detail.push("Is every person you mention identified with a name, year, major or role?");
  if (n === 3) detail.push("Final check: have you verified names, spellings, dates, figures and links?");
  return [["Structure questions", structure], ["Detail questions", detail]];
}

/* Swap this function for a real LLM call. Keep the same return shape. */
async function getFeedback(text, n) {
  const a = analyze(text);
  return n === 1 ? firstDraft(a) : laterDraft(a, n);
  /* Example for a real backend (never put API keys in front-end code):
     const res = await fetch("/api/feedback", { method: "POST",
       headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, stage: n }) });
     return await res.json(); // [[heading, [items...]], ...] */
}

$("feedback-btn").addEventListener("click", async () => {
  const text = $("draft").value;
  if (words(text) < 50) {
    $("feedback-error").textContent = "Paste at least 50 words so we have enough to work with.";
    return;
  }
  $("feedback-error").textContent = "";
  const btn = $("feedback-btn");
  btn.disabled = true; btn.textContent = "Reading your draft...";
  try {
    const n = Number(stage());
    const sections = await getFeedback(text, n);
    $("feedback-results").innerHTML =
      `<div class="result"><h3>Feedback on your ${["first", "second", "third"][n - 1]} draft</h3>` +
      sections.map(([h, items]) => `<h3>${esc(h)}</h3><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("") +
      `</div>`;
  } catch (e) {
    $("feedback-error").textContent = "Something went wrong. Try again.";
  } finally {
    btn.disabled = false; btn.textContent = "Get feedback";
  }
});
