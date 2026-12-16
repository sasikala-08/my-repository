const P = window.PORTFOLIO;
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tags = list => list.map(t => `<span>${t}</span>`).join("");

$("name").textContent = P.name;
$("intro").textContent = P.intro;
$("about-text").textContent = P.about;
const profileImage = $("photo");
if (profileImage) {
  profileImage.src = P.photo;
  profileImage.alt = `Photo of ${P.name}`;
  profileImage.onerror = () => {
    profileImage.alt = "Profile photo could not be loaded";
    profileImage.style.display = "none";
  };
}
$("year").textContent = new Date().getFullYear();
if (P.resume) { $("resume").href = P.resume; $("resume").hidden = false; }

$("stats").innerHTML = P.stats.map(s =>
  `<div class="card stat"><b data-v="${s.value}" data-d="${s.decimals}" data-s="${s.suffix}">${s.value.toFixed(s.decimals)}${s.suffix}</b><span>${s.label}</span></div>`).join("");

$("edu").innerHTML = P.education.map(e =>
  `<li class="card"><h3>${e.title}</h3><p>${e.place}${e.when ? " · " + e.when : ""}</p><span class="score">${e.score}</span></li>`).join("");

$("project-list").innerHTML = P.projects.map(p => `
  <article class="card"><span class="date">${p.date}</span><h3>${p.title}</h3><p><b>${p.subtitle}</b></p><p>${p.description}</p>
  <div class="tags">${tags(p.tags)}</div>
  <div class="plinks">${p.code ? `<a href="${p.code}" target="_blank" rel="noopener">Code ↗</a>` : ""}${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : ""}</div></article>`).join("");

$("ach").innerHTML = P.achievements.map(a => `<article class="card"><h3>${a.title}</h3><p>${a.text}</p></article>`).join("");

// Skill filters
const showSkills = group => {
  $("skill-list").innerHTML = tags(P.skills.filter(s => group === "All" || s.group === group).flatMap(s => s.items));
  [...$("filters").children].forEach(b => b.setAttribute("aria-pressed", b.textContent === group));
};
["All", ...P.skills.map(s => s.group)].forEach(g => {
  const b = document.createElement("button");
  b.textContent = g; b.onclick = () => showSkills(g);
  $("filters").append(b);
});
showSkills("All");

// Contact
const c = P.contact;
$("contact-msg").textContent = c.message;
$("links").innerHTML = [
  `<li>Email: <a href="mailto:${c.email}">${c.email}</a></li>`,
  c.phone && `<li>Phone: <a href="tel:${c.phone.replace(/\s/g, "")}">${c.phone}</a></li>`,
  `<li><a href="${c.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a></li>`,
  `<li><a href="${c.github}" target="_blank" rel="noopener">GitHub ↗</a></li>`
].filter(Boolean).join("");
$("form").onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  location.href = `mailto:${c.email}?subject=${encodeURIComponent("Portfolio message from " + f.get("name"))}&body=${encodeURIComponent(f.get("message"))}`;
};

// Typing effect
if (still) $("typed").textContent = P.roles[0];
else {
  let r = 0, i = 0, dir = 1;
  (function type() {
    const word = P.roles[r];
    i += dir;
    $("typed").textContent = word.slice(0, i);
    let wait = dir > 0 ? 80 : 40;
    if (i === word.length) { dir = -1; wait = 1600; }
    else if (i === 0) { dir = 1; r = (r + 1) % P.roles.length; wait = 300; }
    setTimeout(type, wait);
  })();
}

// Theme (remembered between visits)
const root = document.documentElement;
try { if (localStorage.getItem("theme") === "light") root.classList.add("light"); } catch {}
$("theme").onclick = () => {
  const light = root.classList.toggle("light");
  try { localStorage.setItem("theme", light ? "light" : "dark"); } catch {}
};

// Mobile menu
const setMenu = open => { $("nav").classList.toggle("open", open); $("menu").setAttribute("aria-expanded", open); };
$("menu").onclick = () => setMenu(!$("nav").classList.contains("open"));
$("nav").querySelectorAll("a").forEach(a => a.onclick = () => setMenu(false));

// Reveal on scroll, count up stats, highlight current section
const reveal = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show"); reveal.unobserve(e.target);
  if (still) return;
  e.target.querySelectorAll("b[data-v]").forEach(el => {
    const { v, d, s } = el.dataset, start = performance.now();
    requestAnimationFrame(function step(t) {
      const k = Math.min(Math.max((t - start) / 1200, 0), 1);
      el.textContent = (v * k).toFixed(+d) + s;
      if (k < 1) requestAnimationFrame(step);
    });
  });
}), { threshold: 0.1 });
document.querySelectorAll("section:not(.hero)").forEach(s => { s.classList.add("reveal"); reveal.observe(s); });

const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $("nav").querySelectorAll("a").forEach(a => a.classList.toggle("active", a.hash === "#" + e.target.id));
}), { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("section").forEach(s => spy.observe(s));
