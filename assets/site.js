/* Ahmed Hassan — portfolio behaviour: language, theme, menu, WhatsApp links */
(function () {
  var root = document.documentElement;
  var WA = "201147729020";

  function get(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function set(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }
  function lang() { return root.lang === "en" ? "en" : "ar"; }

  function applyLang(next, remember) {
    root.lang = next;
    root.dir = next === "ar" ? "rtl" : "ltr";
    if (remember) set("lang", next);
    var btn = document.getElementById("langBtn");
    if (btn) {
      btn.textContent = next === "ar" ? "EN" : "ع";
      btn.setAttribute("aria-label", next === "ar" ? "Switch to English" : "التبديل إلى العربية");
    }
    var t = document.querySelector("title");
    if (t && t.dataset.ar && t.dataset.en) t.textContent = next === "ar" ? t.dataset.ar : t.dataset.en;
    var d = document.querySelector('meta[name="description"]');
    if (d && d.dataset.ar && d.dataset.en) d.setAttribute("content", next === "ar" ? d.dataset.ar : d.dataset.en);
    var opts = document.querySelectorAll("option[data-ar]");
    for (var j = 0; j < opts.length; j++) {
      opts[j].textContent = opts[j].getAttribute(next === "ar" ? "data-ar" : "data-en");
    }
    waLinks();
  }

  function applyTheme(next, remember) {
    root.setAttribute("data-theme", next);
    if (remember) set("theme", next);
    var btn = document.getElementById("themeBtn");
    if (btn) {
      btn.setAttribute("aria-label", next === "dark" ? "الوضع الفاتح" : "الوضع الغامق");
    }
  }

  function waLinks() {
    var links = document.querySelectorAll("[data-wa]");
    for (var i = 0; i < links.length; i++) {
      var msg = links[i].getAttribute("data-wa-" + lang()) || links[i].getAttribute("data-wa-ar") || "";
      links[i].setAttribute("href", "https://wa.me/" + WA + (msg ? "?text=" + encodeURIComponent(msg) : ""));
    }
  }

  function init() {
    applyLang(lang(), false);
    applyTheme(root.getAttribute("data-theme") || "light", false);

    var langBtn = document.getElementById("langBtn");
    if (langBtn) langBtn.addEventListener("click", function () { applyLang(lang() === "ar" ? "en" : "ar", true); });

    var themeBtn = document.getElementById("themeBtn");
    if (themeBtn) themeBtn.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });

    var menuBtn = document.getElementById("menuBtn");
    var nav = document.getElementById("nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        var open = nav.getAttribute("data-open") === "true";
        nav.setAttribute("data-open", open ? "false" : "true");
        menuBtn.setAttribute("aria-expanded", open ? "false" : "true");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
          nav.setAttribute("data-open", "false");
          menuBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    waLinks();

    var form = document.getElementById("quoteForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var f = form.elements;
        var isAr = lang() === "ar";
        var lines = isAr
          ? ["مرحباً أحمد، عايز أعرف سعر مشروع.", "الاسم: " + f.name.value, "نوع المشروع: " + f.kind.value, "الميزانية: " + f.budget.value, "التفاصيل: " + f.details.value]
          : ["Hi Ahmed, I'd like a quote.", "Name: " + f.name.value, "Project type: " + f.kind.value, "Budget: " + f.budget.value, "Details: " + f.details.value];
        window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
