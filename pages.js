/* pages.js: multi-page helpers (active nav link, package prefill) */
(function () {
  const page = document.body.dataset.page;
  document.querySelectorAll(".links a[data-page]").forEach((a) => {
    if (a.dataset.page === page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  try {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-svc]");
      if (a) sessionStorage.setItem("svc", a.dataset.svc);
    });
    const svc = sessionStorage.getItem("svc");
    const f = document.getElementById("fSvc");
    if (svc && f) {
      f.value = svc;
      sessionStorage.removeItem("svc");
    }
  } catch (e) {}
})();

/* ===== YouTube series (youtube.html) =====
   To add a new series, add one object to SERIES below. Nothing else to edit.
   playlist: the full playlist URL. episodes: video id + Arabic title (title is shown as written on YouTube).
   Keep `ar` and `en` for the series name and description. */
(function () {
  const SERIES = [
    {
      playlist: "https://www.youtube.com/playlist?list=PLPIvUIzA6Vo0",
      cover: "imgs1/yt-3F7psCirdrQ.webp",
      ar: [
        "سلسلة HTML من الصفر",
        "سلسلة للمبتدئين، حلقة بحلقة وبالترتيب، من غير أي خبرة سابقة. وحلقات جديدة جاية.",
        "شاهد السلسلة كاملة على يوتيوب",
      ],
      en: [
        "Learn HTML from scratch",
        "A beginner series, episode by episode and in order, with no experience needed. New episodes keep coming.",
        "Watch the full series on YouTube",
      ],
    },
    // Add the next series here (CSS, JavaScript) when it exists, same shape as above.
  ];
  const UI = {
    ar: { badge: "كورس مجاني", m: ["بالعربي", "للمبتدئين", "مجاني"], cta: "شاهد القائمة كاملة", playlist: "قائمة تشغيل", full: "السلسلة كاملة" },
    en: { badge: "Free course", m: ["Arabic", "For beginners", "Free"], cta: "Watch the full playlist", playlist: "Playlist", full: "Full series" },
  };
  const box = document.getElementById("seriesList");
  if (!box) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function draw() {
    const l = document.documentElement.lang === "en" ? "en" : "ar";
    const u = UI[l];
    box.innerHTML = SERIES.map((s) => {
      const card = '<a class="vcard" href="' + s.playlist + '" target="_blank" rel="noopener"><span class="vthumb"><img src="' + s.cover + '" alt="" loading="lazy" width="1280" height="720" /><i class="play" aria-hidden="true"></i><em>' + u.playlist + '</em></span><span class="vtitle" dir="auto">' + esc(s[l][2]) + '</span></a>';
      return '<article class="series"><div class="series-info"><span class="series-badge">' + u.badge + '</span><h3>' + esc(s[l][0]) + '</h3><p>' + esc(s[l][1]) + '</p><ul class="series-meta">' + u.m.map((x) => '<li>' + x + '</li>').join("") + '<li>' + u.full + '</li></ul><a class="btn" href="' + s.playlist + '" target="_blank" rel="noopener">' + u.cta + '</a></div><div class="vgrid series-eps">' + card + '</div></article>';
    }).join("");
  }
  draw();
  document.getElementById("langBtn").addEventListener("click", () => setTimeout(draw, 0));
})();
