/* =====================================================
   script.js: المنطق الأساسي للصفحة
   فيه: الترجمات (عربي/إنجليزي) + بيانات المشاريع + اللغة + الثيم + القائمة
   الأسعار والخدمات والنموذج في pricing.js
   ===================================================== */
"use strict";

const NULLEL = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : NULLEL),
  set: () => true,
  apply: () => NULLEL,
});
const $ = (s) => document.querySelector(s) || NULLEL;
const root = document.documentElement;
const EMAIL = "ahmed.hassan.dev77@gmail.com";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const get = (k, d) => {
  try {
    return localStorage.getItem(k) || d;
  } catch (e) {
    return d;
  }
};
const set = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch (e) {}
};

/* ===== 1. الترجمات: كل مفتاح له نص إنجليزي (en) وعربي (ar) =====
   الربط: أي عنصر في index.html عليه data-i18n="المفتاح" بياخد النص من هنا.
   نصوص الأسعار والنبذة والنموذج الإضافية في pricing.js */
const T = {
  en: {
    title: "Ahmed Hassan | Front-End Developer",
    skip: "Skip to content",
    brand: "Ahmed Hassan",
    navYt: "YouTube",
    ytTitle: "My coding YouTube channel",
    ytLead: "I teach web development from scratch in Arabic and build real projects on camera.",
    ytCta: "Subscribe on YouTube",
    ytLong: "Video",
    ytShort: "Short",
    nav1: "Services",
    nav2: "Work",
    nav3: "About",
    nav4: "Contact",
    navHome: "Home",
    expT: "Explore",
    xWork: "Real projects with live demos you can open and try.",
    xYt: "Free Arabic courses that teach web development from scratch.",
    xSvc: "Fixed prices, clear packages, and how an order works.",
    xAbout: "Who I am, how I work, and why you can trust me.",
    xMore: "View",
    shKicker: "A project I built",
    shTitle: "Shabaka: a complete platform for delivering programming work",
    shLead:
      "Not a landing page. A working platform with project requests, quotes, client and freelancer dashboards, online payment and a written refund policy. Built from scratch, and it runs in Arabic and English.",
    shF1T: "Structured payment on both sides",
    shF1D:
      "The client pays before work starts, the amount is held until they accept the delivery, then it goes to the freelancer minus the 10% commission charged to the freelancer only.",
    shF2T: "Full dashboards",
    shF2D:
      "A client dashboard to follow their requests, a freelancer profile and portfolio, and an admin panel for the team.",
    shF3T: "Request and quote in the same shape",
    shF3D:
      "The client describes the project, budget and deadline in clear steps, and the freelancer answers in the same structure, so nothing gets lost in chat.",
    shF4T: "Arabic and English from the ground up",
    shF4D:
      "The whole interface switches between Arabic and English in one tap, and it is built RTL from the start rather than an English layout with translated text on top.",
    shTechLabel: "Built with",
    shCta: "See the platform live",
    shS1: "steps to request a project",
    shS2: "commission, freelancer side only",
    shS3: "dashboards: client, freelancer, admin",
    shS4: "full interface in two languages",
    switch: "العربية",
    themeLight: "Switch to light theme",
    themeDark: "Switch to dark theme",
    badge: "Available for freelance work",
    h1: "Fast, professional websites for your business, in Arabic and English.",
    sub: "Front-end developer. Landing pages, stores, and web tools made with HTML, CSS, and JavaScript.",
    cta1: "See my work",
    f1: "Live projects",
    f2: "Languages in every project",
    sTitle: "What I can build for you",
    sLead: "Clear, fast, and easy to use on any screen.",
    wTitle: "Selected work",
    wLead: "Real projects with live demos you can open and try.",
    live: "Live demo",
    probL: "The problem",
    solL: "The solution",
    buy: "Buy on Khamsat",
    aTitle: "About me",
    aTools: "Tools I use",
    cTitle: "Let's work together",
    cText:
      "Have a project in mind? Send me a message and I'll reply within 24 hours.",
    email: "Email",
    khamsat: "Khamsat",
    mostaql: "Mostaql",
    nafezly: "Nafezly",
    copy: "Copy email address",
    copied: "Email copied.",
    copyFail: "Could not copy. The address is ",
    foot: "Ahmed Hassan. All rights reserved.",
  },
  ar: {
    title: "أحمد حسن | مطوّر واجهات أمامية",
    skip: "تخطي إلى المحتوى",
    brand: "أحمد حسن",
    navYt: "يوتيوب",
    ytTitle: "قناتي لتعليم البرمجة على يوتيوب",
    ytLead: "أشرح تطوير الويب من الصفر بالعربي، وأبني مشاريع حقيقية أمامك خطوة بخطوة.",
    ytCta: "اشترك في القناة",
    ytLong: "فيديو",
    ytShort: "Short",
    nav1: "الخدمات",
    nav2: "الأعمال",
    nav3: "نبذة",
    nav4: "تواصل",
    navHome: "الرئيسية",
    expT: "استكشف الموقع",
    xWork: "مشاريع حقيقية بنسخ تجريبية تقدر تفتحها وتجربها.",
    xYt: "دورات مجانية بالعربي بتعلّمك تطوير الويب من الصفر.",
    xSvc: "أسعار ثابتة وباقات واضحة وإزاي بيتم الطلب.",
    xAbout: "مين أنا، وبشتغل إزاي، وليه تثق فيّ.",
    xMore: "عرض",
    shKicker: "مشروع من بنات أفكاري",
    shTitle: "شبكة: منصة كاملة لتنفيذ مشاريع البرمجة",
    shLead:
      "مش صفحة تعريفية. منصة شغّالة فيها طلب المشروع، وعرض السعر، ولوحة تحكم للعميل والمنفذ، ودفع إلكتروني، وسياسة استرداد مكتوبة. بنيتها من الصفر، وبتشتغل عربي وإنجليزي.",
    shF1T: "دفع منظم من الطرفين",
    shF1D:
      "العميل بيدفع قبل بدء التنفيذ، والمبلغ بيفضل محفوظ لحد ما يقبل التسليم، وبعدها بيتحوّل للمنفذ ناقص عمولة ١٠٪ على المنفذ بس.",
    shF2T: "لوحات تحكم كاملة",
    shF2D:
      "لوحة للعميل يتابع فيها طلباته، ولوحة للمنفذ فيها ملفه وأعماله، ولوحة إدارة للفريق.",
    shF3T: "طلب وعرض بنفس الشكل",
    shF3D:
      "العميل بيوصف المشروع وميزانيته وميعاده في خطوات واضحة، والمنفذ بيقدّم عرضه بنفس الترتيب، فمفيش تفاصيل بتضيع في الشات.",
    shF4T: "عربي وإنجليزي من الأساس",
    shF4D:
      "الواجهة كلها بتتبدّل بين العربي والإنجليزي بضغطة، ومبنية RTL من الأول مش ترجمة ملزوقة على تصميم إنجليزي.",
    shTechLabel: "اتبنت بـ",
    shCta: "شوف المنصة لايف",
    shS1: "خطوات لطلب المشروع",
    shS2: "عمولة على المنفذ بس",
    shS3: "لوحات: عميل ومنفذ وإدارة",
    shS4: "واجهة كاملة بلغتين",
    switch: "English",
    themeLight: "التبديل إلى الوضع النهاري",
    themeDark: "التبديل إلى الوضع الليلي",
    badge: "متاح لمشاريع العمل الحر",
    h1: "مواقع سريعة واحترافية لنشاطك، بالعربية والإنجليزية.",
    sub: "مطوّر واجهات أمامية. صفحات هبوط ومتاجر وأدوات ويب بـ HTML، CSS، JavaScript.",
    cta1: "شاهد أعمالي",
    f1: "مشاريع منشورة",
    f2: "لغتان في كل مشروع",
    sTitle: "ماذا أستطيع أن أبني لك",
    sLead: "مواقع واضحة وسريعة وسهلة الاستخدام على أي شاشة.",
    wTitle: "أعمال مختارة",
    wLead: "مشاريع حقيقية بنسخ تجريبية يمكنك فتحها وتجربتها.",
    live: "النسخة التجريبية",
    probL: "المشكلة",
    solL: "الحل",
    buy: "اشترِ من خمسات",
    aTitle: "نبذة عني",
    aTools: "الأدوات التي أستخدمها",
    cTitle: "لنعمل معاً",
    cText: "لديك مشروع في ذهنك؟ راسلني وسأرد عليك خلال 24 ساعة.",
    email: "البريد",
    khamsat: "خمسات",
    mostaql: "مستقل",
    nafezly: "نفذلي",
    copy: "نسخ البريد الإلكتروني",
    copied: "تم نسخ البريد.",
    copyFail: "تعذّر النسخ. العنوان هو ",
    foot: "أحمد حسن. جميع الحقوق محفوظة.",
  },
};

/* ===== 2. بيانات المشاريع (عدّل هنا) =====
   لإضافة مشروع: انسخ عنصراً كاملاً من القائمة وغيّر:
   img (صورة اللقطة) ، live (رابط النسخة التجريبية) ، buy (رابط خمسات، اختياري)
   tech (التقنيات) ، en و ar (الاسم والوصف) */
const PROJECTS = [
  {
    img: "imgs1/store.webp",
    live: "https://ahmedhassanhamed.github.io/Shamaet-Nour-Store/",
    buy: "https://khamsat.com/programming/ecommerce-development-services/4490414-%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D9%88%D8%A8%D8%B1%D9%85%D8%AC%D8%A9-%D9%88%D8%A7%D8%AC%D9%87%D8%A9-%D9%85%D8%AA%D8%AC%D8%B1-%D8%A5%D9%84%D9%83%D8%AA%D8%B1%D9%88%D9%86%D9%8A-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A-%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A-%D9%88%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A",
    tech: ["HTML", "CSS", "JavaScript", "RTL / LTR", "localStorage"],
    en: [
      "Shamaet Nour Store",
      "A bilingual storefront for candles, perfumes, and home decor with search and filters, cart, wishlist, dark mode, and WhatsApp checkout.",
    ],
    psEn: ["Small shops lose orders when customers cannot browse products easily or order without a payment gateway.", "A bilingual storefront with search, filters, and a cart, and checkout that sends the order straight to WhatsApp."],
    ar: [
      "متجر شمعة نور",
      "واجهة متجر ثنائية اللغة للشموع والعطور وديكور المنزل، مع بحث وفلاتر وسلة ومفضلة ووضع ليلي وإتمام الطلب عبر واتساب.",
    ],
    psAr: ["المحلات الصغيرة بتخسر طلبات لما العميل مش بيقدر يتصفح المنتجات بسهولة أو يطلب من غير بوابة دفع.", "متجر بلغتين فيه بحث وفلاتر وسلة، وإتمام الطلب بيوصل مباشرة على واتساب."],
  },
  {
    img: "imgs1/CV.webp",
    live: "https://ahmedhassanhamed.github.io/CV_Builder",
    buy: "https://khamsat.com/designing/resume-design/4474137-%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D8%B3%D9%8A%D8%B1%D8%A9-%D8%B0%D8%A7%D8%AA%D9%8A%D8%A9-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A%D8%A9-%D8%AC%D8%A7%D9%87%D8%B2%D8%A9-%D9%84%D9%84%D8%A5%D8%B1%D8%B3%D8%A7%D9%84-%D8%A8%D8%B5%D9%8A%D8%BA%D8%A9-pdf",
    tech: [
      "HTML",
      "CSS",
      "JavaScript",
      "localStorage",
      "docx.js",
      "qrcode-generator",
    ],
    en: [
      "CV Builder (AR/EN)",
      "A bilingual CV builder with 7 templates, live preview, PDF and Word (.docx) export, a cover letter generator, an ATS checklist, and drag-and-drop sections. Data is saved in the browser.",
    ],
    psEn: ["Writing a good CV in Arabic and English, in a clean format, takes time and design skills.", "Pick a template, fill in the fields, watch the live preview, and export to PDF or Word in one click."],
    ar: [
      "منشئ السيرة الذاتية (عربي/إنجليزي)",
      "منشئ سير ذاتية ثنائي اللغة بـ 7 قوالب ومعاينة مباشرة وتصدير PDF وWord، مع مولّد خطاب تقديم وقائمة ATS وسحب وإفلات للأقسام. البيانات تُحفظ في المتصفح.",
    ],
    psAr: ["كتابة سيرة ذاتية شكلها كويس بالعربي والإنجليزي بتاخد وقت وتحتاج مهارة تصميم.", "اختار قالب واملا البيانات وشوف المعاينة مباشرة وصدّر PDF أو Word بضغطة."],
  },
  {
    img: "imgs1/cover.webp",
    live: "https://ahmedhassanhamed.github.io/Invoice_Generator/",
    buy: "https://khamsat.com/programming/custom-website-development/4472031-%D9%86%D8%B8%D8%A7%D9%85-%D9%81%D9%88%D8%A7%D8%AA%D9%8A%D8%B1-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A-%D8%B9%D8%B1%D8%A8%D9%8A-%D9%88%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D9%85%D8%B9-%D9%85%D8%B4%D8%A7%D8%B1%D9%83%D8%A9-%D9%88%D8%A7%D8%AA%D8%B3%D8%A7%D8%A8-%D9%88%D9%88%D8%B6%D8%B9-%D9%84%D9%8A%D9%84%D9%8A",
    tech: ["HTML", "CSS", "JavaScript", "localStorage", "html2pdf.js"],
    en: [
      "Invoice Generator (AR/EN)",
      "A bilingual invoice generator with PDF and PNG export, WhatsApp sharing, dark mode, a deposit calculator, client autocomplete, and backup/restore. Data is saved in the browser.",
    ],
    psEn: ["Freelancers and small businesses often write invoices by hand or in a spreadsheet, which looks unprofessional and is easy to get wrong.", "A form that builds a clean bilingual invoice, calculates totals and deposits, and exports to PDF or PNG for sending on WhatsApp."],
    ar: [
      "نظام الفواتير (عربي/إنجليزي)",
      "نظام فواتير ثنائي اللغة مع تصدير PDF وPNG ومشاركة واتساب ووضع ليلي وحاسبة عربون واقتراح العملاء ونسخ احتياطي واستعادة. البيانات تُحفظ في المتصفح.",
    ],
    psAr: ["أصحاب الشغل الحر والمشاريع الصغيرة بيكتبوا الفواتير باليد أو في شيت، وشكلها مش احترافي والغلط فيها سهل.", "نموذج بيطلع فاتورة نظيفة بلغتين، بيحسب الإجمالي والعربون، ويصدّر PDF أو PNG للإرسال على واتساب."],
  },
  {
    img: "imgs1/expense.webp",
    live: "https://ahmedhassanhamed.github.io/expense-tracker/",
    buy: "https://khamsat.com/programming/custom-website-development/4477123-%D9%85%D9%88%D9%82%D8%B9-%D9%84%D8%AA%D8%B3%D8%AC%D9%8A%D9%84-%D9%88%D9%85%D8%AA%D8%A7%D8%A8%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D8%B5%D8%B1%D9%88%D9%81%D8%A7%D8%AA-%D8%A8%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A",
    tech: ["HTML", "CSS", "JavaScript", "localStorage"],
    en: [
      "Expense Tracker",
      "A responsive tracker to record daily spending, organize it by category, and see the running total at a glance, with a category breakdown shown as progress bars. Data stays private in your browser.",
    ],
    psEn: ["It is hard to know where your money goes when spending is not written down.", "Log each expense with a category, see the running total, and read the breakdown from progress bars. Data stays in your browser."],
    ar: [
      "متتبّع المصروفات",
      "متتبّع متجاوب لتسجيل مصروفاتك اليومية وتصنيفها ومعرفة الإجمالي بنظرة، مع توزيع الفئات بأشرطة تقدّم. بياناتك تبقى خاصة في متصفحك.",
    ],
    psAr: ["صعب تعرف فلوسك بتروح فين لو المصاريف مش متسجلة.", "سجّل كل مصروف بفئته، وشوف الإجمالي، واقرأ التوزيع من أشرطة التقدم. البيانات بتفضل في متصفحك."],
  },
];

/* ===== 3. اللغة والعرض ===== */
// اللغة الافتراضية: العربية (لو الزائر اختار لغة قبل كده بتتحفظ وتتحمّل بدلها)
let lang = get("lang", "ar");

/* يرسم كروت الأعمال بحسب اللغة الحالية */
function renderProjects() {
  const t = T[lang];
  $("#cases").innerHTML = PROJECTS.map((p) => {
    const [name, desc] = p[lang];
    p.ps = { en: p.psEn, ar: p.psAr };
    return `<article class="case">
      <div class="frame">
        <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span>${new URL(p.live).host}</span></div>
        <img src="${p.img}" alt="${name}" width="640" height="400" loading="lazy" decoding="async" onerror="this.remove()" />
      </div>
      <div>
        <h3>${name}</h3>
        <p>${desc}</p>
        <dl class="ps"><dt>${t.probL}</dt><dd>${p.ps[lang][0]}</dd><dt>${t.solL}</dt><dd>${p.ps[lang][1]}</dd></dl>
        <ul class="tech">${p.tech.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="actions">
          <a class="btn" href="${p.live}" target="_blank" rel="noopener">${t.live}</a>
          ${p.buy ? `<a class="btn ghost" href="${p.buy}" target="_blank" rel="noopener">${t.buy}</a>` : ""}
        </div>
      </div>
    </article>`;
  }).join("");
}

/* يبدّل الوضع الليلي/النهاري ويحدّث لون شريط المتصفح */
function setTheme(theme) {
  root.dataset.theme = theme;
  $("#themeBtn").textContent = theme === "dark" ? "☾" : "☀";
  $("#themeBtn").setAttribute(
    "aria-label",
    theme === "dark" ? T[lang].themeLight : T[lang].themeDark,
  );
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = theme === "dark" ? "#0f1226" : "#f3f4fb";
}

/* يبدّل اللغة والاتجاه (RTL/LTR) ويعيد كتابة كل النصوص */
function setLang(l) {
  lang = l;
  set("lang", l);
  root.lang = l;
  root.dir = l === "ar" ? "rtl" : "ltr";
  const PT = {
    en: { work: "Work", youtube: "YouTube", services: "Services and prices", about: "About", contact: "Contact" },
    ar: { work: "الأعمال", youtube: "قناة اليوتيوب", services: "الخدمات والأسعار", about: "نبذة عني", contact: "تواصل" },
  }[l][document.body.dataset.page];
  document.title = PT ? PT + " | " + T[l].brand : T[l].title;
  document
    .querySelectorAll("[data-i18n]")
    .forEach((el) => (el.textContent = T[l][el.dataset.i18n]));
  $("#langBtn").textContent = T[l].switch;
  setTheme(root.dataset.theme);
  renderProjects();
}

/* ===== 4. التشغيل وأزرار الهيدر (لغة، ثيم، قائمة الموبايل، نسخ البريد) ===== */
root.dataset.theme = get("theme", "dark");
$("#nProjects").textContent = PROJECTS.length;
$("#year").textContent = new Date().getFullYear();
setLang(lang);

$("#langBtn").addEventListener("click", () =>
  setLang(lang === "en" ? "ar" : "en"),
);
$("#themeBtn").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  set("theme", next);
  setTheme(next);
});

const menuBtn = $("#menuBtn");
const links = $("#links");
const setMenu = (open) => {
  links.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
};
menuBtn.addEventListener("click", () =>
  setMenu(menuBtn.getAttribute("aria-expanded") !== "true"),
);
links.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
document.addEventListener(
  "keydown",
  (e) => e.key === "Escape" && setMenu(false),
);

$("#copyBtn").addEventListener("click", async () => {
  const status = $("#status");
  try {
    await navigator.clipboard.writeText(EMAIL);
    status.textContent = T[lang].copied;
  } catch (e) {
    status.textContent = T[lang].copyFail + EMAIL;
  }
  setTimeout(() => (status.textContent = ""), 3000);
});
