/* Ahmed Hassan — portfolio behaviour: language, theme, menu, WhatsApp links */
(function () {
  var root = document.documentElement;
  var store = {
    get: function (k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
  };

  var WA_NUMBER = "201147729020";
  var WA_TEXT = {
    ar: "مرحباً أحمد، شفت البورتفوليوه وعايز أعرف سعر مشروع: ",
    en: "Hi Ahmed, I saw your portfolio and I'd like a quote for: ",
  };

  function lang() {
    return root.lang === "en" ? "en" : "ar";
  }

  function applyLang(next, remember) {
    root.lang = next;
    root.dir = next === "ar" ? "rtl" : "ltr";
    if (remember) store.set("lang", next);
    var langBtn = document.getElementById("langBtn");
    if (langBtn) {
      langBtn.textContent = next === "ar" ? "EN" : "ع";
      langBtn.setAttribute(
        "aria-label",
        next === "ar" ? "Switch to English" : "التبديل إلى العربية"
      );
    }
    var title = document.getElementById("pageTitle");
    if (title) title.textContent = next === "ar" ? title.dataset.ar : title.dataset.en;
    document.title =
      next === "ar"
        ? "أحمد حسن — مطوّر واجهات أمامية | مواقع ومتاجر بالعربي والإنجليزي"
        : "Ahmed Hassan — Front-end developer | Fast bilingual websites and stores";
    setWaLinks();
  }

  function setWaLinks() {
    var text = encodeURIComponent(WA_TEXT[lang()]);
    var links = document.querySelectorAll("[data-wa]");
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute("href", "https://wa.me/" + WA_NUMBER + "?text=" + text);
    }
  }

  function applyTheme(next, remember) {
    root.setAttribute("data-theme", next);
    if (remember) store.set("theme", next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#0e0e10" : "#faf6ec");
    var btn = document.getElementById("themeBtn");
    if (btn) {
      btn.setAttribute(
        "aria-label",
        next === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  // start from whatever the inline head script already applied
  applyLang(lang(), false);
  applyTheme(root.getAttribute("data-theme") || (store.get("theme") || "dark"), false);

  var langBtn = document.getElementById("langBtn");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      applyLang(lang() === "ar" ? "en" : "ar", true);
    });
  }

  var themeBtn = document.getElementById("themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  // mobile menu
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // footer year
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
