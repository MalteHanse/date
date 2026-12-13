// All texts live here, so they're easy to change.
const TEXT = {
  question: "Will you go on a date with me?",
  yes: "Yes, let's do it!",
  no: "Ew, no thanks.",
  // Shown one after another each time she presses No; then it starts over.
  areYouSure: [
    "Are you sure?",
    "Really sure?",
    "Think about it one more time...🥺",
  ],
  when: "Before or after New Year's?",
  before: "Before 🎄",
  after: "After 🎆",
  pick: "Which day works for you?",
  confirm: "That's the one!",
  done: "It's a date! 🥳",
  screenshot: "Send me a screenshot of this 📸",
};

// Latest day she can pick when choosing "after New Year's".
const LATEST_AFTER = "2027-02-28";

// ---------------------------------------------------------------------------

const $ = (id) => document.getElementById(id);

function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
}

function iso(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function confetti() {
  const box = $("confetti");
  const pieces = ["💖", "🎉", "✨", "💕", "🥳"];
  for (let i = 0; i < 40; i++) {
    const s = document.createElement("span");
    s.textContent = pieces[i % pieces.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDuration = 2 + Math.random() * 2 + "s";
    s.style.animationDelay = Math.random() * 0.6 + "s";
    box.appendChild(s);
    setTimeout(() => s.remove(), 5000);
  }
}

// Fill in texts
$("ask-text").textContent = TEXT.question;
$("yes").textContent = TEXT.yes;
$("no").textContent = TEXT.no;
$("when-text").textContent = TEXT.when;
$("before").textContent = TEXT.before;
$("after").textContent = TEXT.after;
$("pick-text").textContent = TEXT.pick;
$("confirm").textContent = TEXT.confirm;
$("done-text").textContent = TEXT.done;
$("screenshot").textContent = TEXT.screenshot;

// 1. Ask + "Are you sure?" loop
let noCount = 0;
$("no").addEventListener("click", () => {
  const h = $("ask-text");
  h.textContent = TEXT.areYouSure[noCount % TEXT.areYouSure.length];
  h.classList.remove("shake");
  void h.offsetWidth; // restart animation
  h.classList.add("shake");
  $("ask-emoji").textContent = "🥺";
  noCount++;
  // Yes gets a little bigger each time (capped)
  const grow = Math.min(noCount, 6);
  $("yes").style.fontSize = 1.05 + grow * 0.12 + "rem";
  $("yes").style.padding = `${14 + grow * 2}px ${24 + grow * 4}px`;
});

$("yes").addEventListener("click", () => {
  confetti();
  show("when");
});

// 2. Before / after New Year's
const today = new Date();
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
const newYear = new Date(today.getFullYear() + 1, 0, 1);
const newYearsEve = new Date(today.getFullYear(), 11, 31);

// If it's already Dec 31, there's no "before" left to pick.
if (tomorrow > newYearsEve) $("before").hidden = true;

function openPicker(min, max) {
  const input = $("day");
  input.min = min;
  input.max = max;
  input.value = "";
  $("confirm").disabled = true;
  show("pick");
}

$("before").addEventListener("click", () => openPicker(iso(tomorrow), iso(newYearsEve)));
$("after").addEventListener("click", () => openPicker(iso(newYear), LATEST_AFTER));

// 3. Pick a day
function checkDay() {
  const input = $("day");
  const v = input.value;
  $("confirm").disabled = !v || v < input.min || v > input.max;
}
$("day").addEventListener("input", checkDay);
$("day").addEventListener("change", checkDay); // some phones only fire "change"

$("back").addEventListener("click", () => show("when"));

$("confirm").addEventListener("click", () => {
  const [y, m, d] = $("day").value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  $("done-day").textContent = date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  confetti();
  show("done");
});
