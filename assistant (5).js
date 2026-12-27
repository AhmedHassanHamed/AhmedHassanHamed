/* =====================================================
   assistant.js: مساعد أحمد على الموقع
   شات ذكي بقواعد وقرارات (decision tree) — من غير أي LLM
   أو اشتراك مدفوع. بيسأل العميل عايز يبني إيه، يعرضله شغل
   مشابه من أعمال أحمد، يوصّله للسعر التقريبي، وياخد اسمه
   ورقمه وتفاصيله ويبعتهم لجدول الطلبات (Supabase) — ومحدش
   بيشوفهم غير أحمد.
   ===================================================== */
(function () {
  "use strict";

  /* ===== 1. الإعدادات ===== */
  const CFG = {
    wa: "201147729020",
    portrait: "assets/portrait.webp",
    // مكان تخزين طلبات العملاء (Supabase بتاع أحمد). لو فاضي، الشات
    // بيشتغل عادي بس بيحفظ الطلب في المتصفح ويقول للعميل يبعته واتساب.
    leads: {
      url: "https://onyafowdxqsfszzjxqbk.supabase.co",
      key: "sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH",
      table: "portfolio_leads",
    },
    // مسار الذكاء (اختياري): حط هنا رابط الـCloudflare Worker بعد ما تنشره.
    // لو فاضي، الشات بيشتغل بالقواعد بس — مفيش أي كسر.
    llm: {
      url: "https://onyafowdxqsfszzjxqbk.supabase.co/functions/v1/portfolio_assistant",
      timeout: 9000,
      useLeadsKey: true, // لو الدالة محتاجة apikey (سوبابيز) بنبعت نفس مفتاح الموقع
    },
  };

  /* ===== 2. الأسعار المنشورة على الموقع (مفيش أي رقم مخترع هنا) =====
     صفحة الخدمات: لاندنج 2,500 / متجر 6,500 / نظام 15,000 / دعم 150 ج/ساعة
     الباقات الشهرية: 500 / 900 / 1,500 ج  — التعديلين الأولين مجانيين */
  const PRICE = {
    store: { from: 6500, days: { ar: "5–7 أيام", en: "5–7 days" } },
    landing: { from: 2500, days: { ar: "3–5 أيام", en: "3–5 days" } },
    system: { from: 15000, days: { ar: "بتتحدد في العرض", en: "set in the quote" } },
    portfolio: { custom: true, days: { ar: "بيتحدد حسب الحجم", en: "depends on size" } },
    support: { from: 150, hourly: true, days: { ar: "حسب الشغل", en: "depends on the job" } },
    other: { custom: true, days: { ar: "بيتحدد في العرض", en: "set in the quote" } },
  };

  /* ===== 3. أعمال مشابهة لكل نوع (من معرض الأعمال) ===== */
  const BASE = "https://ahmedhassanhamed.github.io/";
  const WORKS = {
    store: [
      {
        img: "project-store.webp",
        name: { ar: "متجر شمعة نور", en: "Shamaet Nour Store" },
        tag: { ar: "متجر بلغتين · بحث وسلة · طلب على واتساب", en: "Bilingual store · search, cart, WhatsApp checkout" },
        url: BASE + "Shamaet-Nour-Store/",
      },
      {
        img: "project-abu-hussein.webp",
        name: { ar: "حلواني أبو حسين", en: "Helwany Abu Hussein" },
        tag: { ar: "متجر حلويات · منتجات بأسعارها وسلة", en: "Sweets store · products, prices, cart" },
        url: BASE + "demos/abu-hussein.html",
      },
    ],
    landing: [
      {
        img: "project-eshraq.webp",
        name: { ar: "إشراق للبصريات", en: "Eshraq Optics" },
        tag: { ar: "صفحة واحدة · خدمات ومواعيد وحجز على واتساب", en: "One page · services, hours, WhatsApp booking" },
        url: BASE + "demos/eshraq-optics.html",
      },
      {
        img: "project-abu-hussein.webp",
        name: { ar: "حلواني أبو حسين", en: "Helwany Abu Hussein" },
        tag: { ar: "منتجات بصور وأسعار وطلب مباشر", en: "Products, prices, direct ordering" },
        url: BASE + "demos/abu-hussein.html",
      },
    ],
    system: [
      {
        img: "project-cute-kids.webp",
        name: { ar: "كيوت كيدز: نظام حضانة", en: "Cute Kids: nursery system" },
        tag: { ar: "حضور وغياب · مدفوعات ومتأخرات · تقارير", en: "Attendance · payments · reports" },
        url: BASE + "demos/cute-kids-system.html",
      },
      {
        img: "project-tanwir.webp",
        name: { ar: "تنوير: منصة تخطيط المذاكرة", en: "Tanwir: study-plan platform" },
        tag: { ar: "خطة يوم بيوم بتتظبط لوحدها", en: "A day-by-day plan that adjusts itself" },
        url: BASE + "demos/tanwir/",
      },
    ],
    portfolio: [
      {
        img: "imgs1/og-share.jpg",
        name: { ar: "موقع أحمد نفسه (اللي انت فيه)", en: "Ahmed's own site (the one you're on)" },
        tag: { ar: "صفحات · وضع ليلي · عربي وإنجليزي", en: "Pages · dark mode · Arabic and English" },
        url: BASE,
      },
      {
        img: "project-cv.webp",
        name: { ar: "منشئ السيرة الذاتية", en: "CV Builder" },
        tag: { ar: "7 قوالب · تصدير PDF وWord", en: "7 templates · PDF and Word export" },
        url: BASE + "CV_Builder/",
      },
    ],
    support: [
      {
        img: "project-tanwir.webp",
        name: { ar: "تنوير", en: "Tanwir" },
        tag: { ar: "مثال على شغل أحمد اللي بيتابع بعد التسليم", en: "An example of Ahmed's work after handover" },
        url: BASE + "demos/tanwir/",
      },
    ],
    other: [
      {
        img: "project-shabaka.webp",
        name: { ar: "شبكة: منصة كاملة", en: "Shabaka: full platform" },
        tag: { ar: "طلب وعرض ولوحات ودفع · عربي وإنجليزي", en: "Requests, quotes, dashboards, payment · AR/EN" },
        url: BASE + "shabaka/",
      },
      {
        img: "project-cute-kids.webp",
        name: { ar: "كيوت كيدز: نظام حضانة", en: "Cute Kids: nursery system" },
        tag: { ar: "صلاحيات وحضور ومدفوعات وتقارير", en: "Roles, attendance, payments, reports" },
        url: BASE + "demos/cute-kids-system.html",
      },
    ],
  };

  /* ===== 4. النصوص ===== */
  const L = {
    ar: {
      title: "مساعد أحمد",
      status: "أونلاين · الرد في أقل من 24 ساعة",
      ph: "اكتب هنا…",
      note: "بياناتك بتوصل لأحمد بس، مش بتظهر لحد تاني.",
      llmNote: "المحادثة بتتم على مساعد ذكي، فمتبعتش بيانات حساسة (كروت أو باسوردات).",
      restart: "ابدأ من جديد",
      close: "اقفل",
      langBtn: "EN",
      hello:
        "أهلاً بيك. أنا مساعد أحمد حسن — بيبني مواقع ومتاجر وأنظمة إدارة بتشتغل فعلًا، وبيقدر يقولك السعر التقريبي من أول محادثة.",
      nudges: [
        "خلينا نتقدّم خطوة: قولي نوع شغلك في سطر، وأنا أقولك أنسب حاجة ليه وسعرها التقريبي.",
        "أحسن حاجة نفعلها دلوقتي: ابعتلي فكرة مشروعك في سطر واحد، وأنا أرد عليك بالتفاصيل والمدة.",
        "لو تحب نبدأ من هنا: شغلك إيه؟ وأنا أوصلك للسعر والخطوة اللي بعدها.",
        "عايز رقم تقريبي؟ قولي نوع الشغل بس، وأنا أقولك السعر المنشور والمدة.",
      ],
      q1: "احكيلي عن شغلك أو المشروع اللي في دماغك، وأنا أوصلك للسعر والخطوة اللي بعدها.",
      types: [
        ["store", "متجر أونلاين"],
        ["landing", "صفحة لاندنج"],
        ["system", "نظام إدارة"],
        ["portfolio", "موقع شخصي"],
        ["support", "صيانة وتعديل"],
        ["other", "مش متأكد لسه"],
      ],
      questions: {
        store: [
          {
            key: "product",
            q: "تمام، بتبيع إيه بالظبط؟",
            chips: [
              ["ملابس وأحذية", "ملابس وأحذية"],
              ["أكل وحلويات", "أكل وحلويات"],
              ["مستحضرات تجميل", "مستحضرات تجميل"],
              ["إلكترونيات", "إلكترونيات"],
              ["حاجة تانية", "حاجة تانية"],
            ],
          },
          {
            key: "count",
            q: "كام منتج هتعرض في المتجر تقريبًا؟",
            chips: [
              ["أقل من 10", "أقل من 10"],
              ["من 10 لـ 30", "من 10 لـ 30"],
              ["أكتر من 30", "أكتر من 30"],
            ],
          },
          {
            key: "lang",
            q: "تحب المتجر يبقى بلغتين؟",
            chips: [
              ["عربي بس", "عربي بس"],
              ["عربي وإنجليزي", "عربي وإنجليزي"],
            ],
          },
        ],
        landing: [
          {
            key: "what",
            q: "الصفحة دي بتاعة إيه؟",
            chips: [
              ["خدمة", "خدمة"],
              ["منتج", "منتج"],
              ["حملة إعلانية", "حملة إعلانية"],
              ["حاجة تانية", "حاجة تانية"],
            ],
          },
          {
            key: "need",
            q: "إيه أهم حاجة تحب تبقى فيها؟",
            chips: [
              ["زرار واتساب", "زرار واتساب"],
              ["نموذج طلب", "نموذج طلب"],
              ["أسعار", "أسعار"],
              ["كل ده", "كل ده"],
            ],
          },
        ],
        system: [
          {
            key: "for",
            q: "النظام لمين؟",
            chips: [
              ["حضانة أو مدرسة", "حضانة أو مدرسة"],
              ["عيادة", "عيادة"],
              ["محل أو مخزن", "محل أو مخزن"],
              ["شركة", "شركة"],
            ],
          },
          {
            key: "main",
            q: "أهم حاجة تحب تتابعها فيه؟",
            chips: [
              ["حضور وغياب", "حضور وغياب"],
              ["مدفوعات ومتأخرات", "مدفوعات ومتأخرات"],
              ["تقارير", "تقارير"],
              ["كل ده", "كل ده"],
            ],
          },
        ],
        portfolio: [
          {
            key: "job",
            q: "شغلك إيه؟",
            chips: [
              ["مبرمج أو مصمم", "مبرمج أو مصمم"],
              ["طبيب أو مهندس", "طبيب أو مهندس"],
              ["طالب", "طالب"],
              ["حاجة تانية", "حاجة تانية"],
            ],
          },
          {
            key: "show",
            q: "عايز الموقع يوريهم إيه؟",
            chips: [
              ["أعمالي", "أعمالي"],
              ["سيرتي الذاتية", "سيرتي الذاتية"],
              ["بيانات التواصل", "بيانات التواصل"],
              ["كل ده", "كل ده"],
            ],
          },
        ],
        support: [
          {
            key: "state",
            q: "عندك موقع شغّال ومحتاج حد يظبطه؟",
            chips: [
              ["عندي موقع شغّال", "عندي موقع شغّال"],
              ["لسه هعمله", "لسه هعمله"],
            ],
          },
        ],
        other: [],
      },
      simTitle: "شوف شغل أحمد القريب من اللي بتطلبه:",
      priceTitle: (n) => `التقدير المبدئي: يبدأ من ${n} ج`,
      priceHourly: (n) => `التقدير المبدئي: ${n} ج/ساعة (أقل من ساعة بيتحسب ساعة)`,
      daysLabel: (d) => `المدة التقريبية: ${d}`,
      pricePortfolio:
        "سعر الموقع الشخصي بيتحدد حسب حجمه (عدد الصفحات والمشاريع) — بنتفق عليه في الأول قبل أي شغل.",
      priceCustom:
        "الشغل زي ده (منصة أو نظام مخصص) مفيش له سعر ثابت — أحمد بيقرأ التفاصيل ويبعت عرض مكتوب بالسعر والمدة قبل أي دفع.",
      priceNote:
        "ده سعر البداية بس. السعر النهائي بيتكتب في عرض قبل أي دفع، والتعديلين الأولين مجانيين.",
      planNote: "ولو عايز موقعك يتحدّث بعد التسليم، فيه باقات شهرية تبدأ من 500 ج/شهر.",
      askName: "تحب أحمد يكلمك؟ اكتب اسمك الأول.",
      askPhone: "رقم واتسابك إيه؟ (عشان يرد عليك عليه)",
      askDetails: "آخر حاجة: اكتبلي سطرين عن شغلك أو اللي محتاجه بالظبط.",
      skip: "اختصرها",
      review: "دي خلاصة طلبك:",
      send: "ابعت الطلب",
      edit: "أعدّل البيانات",
      labels: {
        name: "الاسم",
        phone: "الرقم",
        want: "المطلوب",
        answers: "التفاصيل",
        details: "ملاحظات",
      },
      sending: "ببعته…",
      ok: (n, p) =>
        `تم، وصلني طلبك يا ${n}، وأحمد هيرد عليك على ${p} في أقرب وقت (غالبًا في أقل من 24 ساعة).`,
      ok2: "لو مستعجل وعايز تكلمه دلوقتي:",
      fail:
        "معلش، الإرسال المباشر مش شغّال دلوقتي، بس طلبك محفوظ عندك. ابعتُه لأحمد على واتساب بضغطة:",
      waBtn: "ابعت على واتساب",
      copied: "تم النسخ",
      copyBtn: "انسخ الطلب",
      restartMsg: "تمام، نبدأ من الأول. عايز نبني إيه؟",
      help: "تحب نبدأ؟ اختار من اللي تحت.",
      ackType: (label) => `فهمت إنك عايز ${label} — يلا نكمّل.`,
      ackWeak: "فهمت إنك محتاج موقع. أغلب اللي بيقولوا كده بيقصدوا صفحة واحدة (لاندنج) بتركّز على حاجة واحدة، فماشي على كده — ولو تقصد متجر أو نظام أو موقع شخصي، قولي وأنا أغير.",
      ackOther: "فهمت إنك عايز شغل مخصص زي منصة كاملة — يلا نشوف أقرب حاجة ليه.",
      switchTo: (label) => `تمام، نخليها ${label}.`,
      confirm: (label) => `فهمت إنك تقصد ${label} — صح؟`,
      yes: "أيوه، كمّل",
      noOther: "لأ، حاجة تانية",
      typeOther: "مش متأكد لسه",
      typesPrompt: "تحب نبني إيه؟ اختار من اللي تحت:",
      unsureLine: [
        "مفيش مشكلة، مش لازم تحدد دلوقتي.",
        "اللاندنج صفحة واحدة بتركّز على حاجة واحدة، المتجر بيبيع منتجات، النظام بيدير شغل جوه المكان، والموقع الشخصي بيعرض شغلك.",
        "اختار الأقرب ليك:",
      ],
      noUnderstand: "معلش مفهمتش قصدك. اختار من اللي تحت وأنا أكمّل معاك:",
      reviewHint: "اختار «ابعت الطلب» أو «أعدّل البيانات» من تحت.",
      qRetry: " (اختار من اللي تحت، أو اكتب اللي تحبه)",
      gotIt: (v) => `تمام، ${v} — خدتها في الحسبان.`,
      priceAll: "السعر بيعتمد على نوع الشغل: صفحة لاندنج تبدأ من 2,500 ج، متجر 6,500 ج، نظام إدارة 15,000 ج، والموقع الشخصي بيتحدد حسب حجمه.",
      payLine: "الدفع 50% مقدم والباقي عند التسليم، بإنستاباي أو فودافون كاش أو تحويل بنكي. وبره مصر باي بال أو بايونير بعد ما نتفق.",
      revLine: "فيه جولتين تعديل مجانيين على الشغل المتفق عليه، وأي تعديلات بعد كده بالاتفاق.",
      langLine: "أيوه، كل حاجة بتتعمل عربي وإنجليزي من الأول (مش ترجمة ملزوقة)، والاتجاه بيتظبط RTL.",
      supportLine: "الصيانة 150 ج/ساعة (أقل من ساعة بيتحسب ساعة)، أو ضمن باقة شهرية من 500 ج/شهر. التعديلين الأولين بعد التسليم مجانيين.",
      st: { on: "أونلاين · الرد في أقل من 24 ساعة", think: "بيفكر…", type: "بيكتب…" },
      errName: "اكتب اسمك بالحروف الأول",
      errPhone: "الرقم شكله مش مظبوط. اكتبه بالأرقام زي 01012345678.",
      back: "رجوع",
    },
    en: {
      title: "Ahmed's assistant",
      status: "Online · replies within 24 hours",
      ph: "Type here…",
      note: "Your details go to Ahmed only. Nobody else sees them.",
      llmNote: "This chat runs on an AI assistant, so don't send sensitive data (cards or passwords).",
      restart: "Start over",
      close: "Close",
      langBtn: "AR",
      hello:
        "Hi. I'm Ahmed Hassan's assistant — he builds websites, stores and management systems that actually run the business, and I can give you a realistic starting price right here.",
      nudges: [
        "Let's move forward: tell me your business in one line and I'll give you the closest fit and its rough price.",
        "The fastest next step: describe your project in a sentence and I'll come back with details and timing.",
        "If you like, start here: what's your business? I'll take you to the price and the next step.",
        "Want a number? Just tell me the type of work and I'll give you the published starting price and timeline.",
      ],
      q1: "Tell me about your business or the project in your head, and I will get you to a price and the next step.",
      types: [
        ["store", "Online store"],
        ["landing", "Landing page"],
        ["system", "Management system"],
        ["portfolio", "Personal site"],
        ["support", "Fix / support"],
        ["other", "Not sure yet"],
      ],
      questions: {
        store: [
          {
            key: "product",
            q: "Nice. What do you sell?",
            chips: [
              ["Clothing", "Clothing"],
              ["Food and sweets", "Food and sweets"],
              ["Beauty products", "Beauty products"],
              ["Electronics", "Electronics"],
              ["Something else", "Something else"],
            ],
          },
          {
            key: "count",
            q: "Roughly how many products will the store show?",
            chips: [
              ["Under 10", "Under 10"],
              ["10 to 30", "10 to 30"],
              ["Over 30", "Over 30"],
            ],
          },
          {
            key: "lang",
            q: "Should the store be bilingual?",
            chips: [
              ["Arabic only", "Arabic only"],
              ["Arabic and English", "Arabic and English"],
            ],
          },
        ],
        landing: [
          {
            key: "what",
            q: "What is the page for?",
            chips: [
              ["A service", "A service"],
              ["A product", "A product"],
              ["An ad campaign", "An ad campaign"],
              ["Something else", "Something else"],
            ],
          },
          {
            key: "need",
            q: "What matters most on it?",
            chips: [
              ["WhatsApp button", "WhatsApp button"],
              ["Order form", "Order form"],
              ["Prices", "Prices"],
              ["All of it", "All of it"],
            ],
          },
        ],
        system: [
          {
            key: "for",
            q: "Who is the system for?",
            chips: [
              ["Nursery or school", "Nursery or school"],
              ["Clinic", "Clinic"],
              ["Shop or store room", "Shop or store room"],
              ["Company", "Company"],
            ],
          },
          {
            key: "main",
            q: "What do you most want to track?",
            chips: [
              ["Attendance", "Attendance"],
              ["Payments and late balances", "Payments and late balances"],
              ["Reports", "Reports"],
              ["All of it", "All of it"],
            ],
          },
        ],
        portfolio: [
          {
            key: "job",
            q: "What do you do?",
            chips: [
              ["Developer or designer", "Developer or designer"],
              ["Doctor or engineer", "Doctor or engineer"],
              ["Student", "Student"],
              ["Something else", "Something else"],
            ],
          },
          {
            key: "show",
            q: "What should the site show?",
            chips: [
              ["My work", "My work"],
              ["My CV", "My CV"],
              ["Contact details", "Contact details"],
              ["All of it", "All of it"],
            ],
          },
        ],
        support: [
          {
            key: "state",
            q: "Do you have a live site that needs fixing?",
            chips: [
              ["I have a live site", "I have a live site"],
              ["Not built yet", "Not built yet"],
            ],
          },
        ],
        other: [],
      },
      simTitle: "Here's Ahmed's work closest to what you need:",
      priceTitle: (n) => `Rough estimate: from EGP ${n}`,
      priceHourly: (n) => `Rough estimate: EGP ${n} per hour (1-hour minimum)`,
      daysLabel: (d) => `Typical delivery: ${d}`,
      pricePortfolio:
        "A personal site is priced by its size (number of pages and projects) — we agree on it up front, before any work.",
      priceCustom:
        "Work like this (a platform or a custom system) has no fixed price — Ahmed reads the details and sends a written quote with price and timeline before any payment.",
      priceNote:
        "That's the starting price. The final price comes in a written quote before any payment, and the first two revision rounds are free.",
      planNote: "If you want the site kept updated after handover, monthly plans start at EGP 500.",
      askName: "Want Ahmed to call you? Write your name first.",
      askPhone: "What's your WhatsApp number? (so he can reply there)",
      askDetails: "Last thing: two lines about your business or exactly what you need.",
      skip: "Skip",
      review: "Here's your request:",
      send: "Send request",
      edit: "Edit details",
      labels: {
        name: "Name",
        phone: "Number",
        want: "Wanted",
        answers: "Details",
        details: "Notes",
      },
      sending: "Sending…",
      ok: (n, p) =>
        `Done. Got it, ${n}. Ahmed will reply on ${p} as soon as he can (usually within 24 hours).`,
      ok2: "If it's urgent, message him now:",
      fail:
        "Sorry, direct sending isn't working right now. Your request is saved on your side. Send it to Ahmed on WhatsApp in one tap:",
      waBtn: "Send on WhatsApp",
      copied: "Copied",
      copyBtn: "Copy request",
      restartMsg: "Okay, starting over. What would you like to build?",
      help: "Shall we start? Pick one below.",
      ackType: (label) => `Got it — you want ${label}. Let's go.`,
      ackWeak: "Got it — you need a website. Most people who say that mean a single page (landing), so I'll go with that — if you meant a store, a system or a personal site, say so and I'll switch.",
      ackOther: "Got it — you want something custom, like a full platform. Let me show the closest work.",
      switchTo: (label) => `Okay, let's make it ${label}.`,
      confirm: (label) => `I read that as ${label} — right?`,
      yes: "Yes, continue",
      noOther: "No, something else",
      typeOther: "Not sure yet",
      typesPrompt: "What would you like to build? Pick one below:",
      unsureLine: [
        "No problem, you don't have to decide now.",
        "A landing page is one page focused on one thing, a store sells products, a system runs the work inside the place, and a personal site shows your work.",
        "Pick the closest:",
      ],
      noUnderstand: "Sorry, I didn't get that. Pick one below and I'll take it from there:",
      reviewHint: "Pick \u201cSend request\u201d or \u201cEdit details\u201d below.",
      qRetry: " (pick below, or type your answer)",
      gotIt: (v) => `Got it — ${v}, noted.`,
      priceAll: "Price depends on the type: a landing page starts at EGP 2,500, a store at 6,500, a management system at 15,000, and a personal site is priced by its size.",
      payLine: "50% up front and the rest on delivery, by InstaPay, Vodafone Cash or bank transfer. Outside Egypt: PayPal or Payoneer, agreed first.",
      revLine: "Two free revision rounds on the agreed work; anything after that is agreed separately.",
      langLine: "Yes, everything is built Arabic and English from the start (not a translation layer), with proper RTL.",
      supportLine: "Support is EGP 150/hour (1-hour minimum), or inside a monthly plan from EGP 500. The first two revisions after handover are free.",
      st: { on: "Online \u00b7 replies within 24 hours", think: "Thinking\u2026", type: "Typing\u2026" },
      errName: "Please write your name first",
      errPhone: "That number doesn't look right. Use digits like 01012345678.",
      back: "Back",
    },
  };

  /* ===== 5. الحالة ===== */
  const KEY = "pa_chat_v2";
  const OLD_KEY = "pa_chat_v1";
  const LOG_MAX = 60;
  let lang = document.documentElement.lang === "en" ? "en" : "ar";
  const t = () => L[lang];
  let S = loadState();
  let busy = false;

  function loadState() {
    try {
      sessionStorage.removeItem(OLD_KEY);
      sessionStorage.removeItem(KEY);
    } catch (e) {}
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && typeof s === "object" && s.step && s.v === 2) return s;
        localStorage.removeItem(KEY);
      }
    } catch (e) {
      try {
        localStorage.removeItem(KEY);
      } catch (e2) {}
    }
    return fresh();
  }
  function fresh() {
    return { v: 2, step: "start", type: null, answers: [], facts: {}, asked: {}, pending: null, history: [], log: [], name: "", phone: "", details: "", submitted: false, greeted: false };
  }
  function save() {
    try {
      if (S.log && S.log.length > LOG_MAX) S.log = S.log.slice(-LOG_MAX);
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  /* ===== 6. عناصر الواجهة ===== */
  let panel, msgs, form, input, launch, chipsWrap, statusEl;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function build() {
    document.body.classList.add("pa-on");

    launch = el("button", "pa-launch");
    launch.type = "button";
    launch.setAttribute("aria-label", t().title);
    launch.innerHTML =
      '<span class="pa-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.7-.8L3 21l1.9-5a8.4 8.4 0 0 1-.9-3.8 8.4 8.4 0 0 1 8.5-8.4 8.4 8.4 0 0 1 8.5 8.4Z"/></svg></span>' +
      '<span class="pa-lbl"></span><span class="pa-dot" aria-hidden="true"></span>';
    launch.querySelector(".pa-lbl").textContent = lang === "ar" ? "اسأل عن مشروعك" : "Ask about a project";
    launch.addEventListener("click", () => toggle());
    document.body.appendChild(launch);

    panel = el("section", "pa-panel");
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-label", t().title);

    const head = el("header", "pa-head");
    const av = el("div", "pa-av");
    const img = el("img");
    img.src = CFG.portrait;
    img.alt = "";
    img.width = 40;
    img.height = 40;
    av.appendChild(img);
    const who = el("div", "pa-who");
    const nm = el("b", null, t().title);
    const badge = el("span", "pa-badge");
    badge.innerHTML =
      '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>' +
      (lang === "ar" ? "مدعوم بالذكاء الاصطناعي" : "AI-powered");
    const nmRow = el("div", "pa-nm");
    nmRow.append(nm, badge);
    statusEl = el("span", null, t().status);
    who.append(nmRow, statusEl);
    const tools = el("div", "pa-x");
    const langBtn = el("button", "pa-ib", t().langBtn);
    langBtn.type = "button";
    langBtn.setAttribute("aria-label", "Switch language");
    langBtn.addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      S = fresh();
      save();
      panel.remove();
      launch.remove();
      build();
      openPanel();
      runStep();
    });
    const x = el("button", "pa-ib");
    x.type = "button";
    x.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.setAttribute("aria-label", t().close);
    x.addEventListener("click", () => toggle(false));
    const restartBtn = el("button", "pa-ib pa-new", lang === "ar" ? "جديد" : "New");
    restartBtn.type = "button";
    restartBtn.setAttribute("aria-label", t().restart);
    restartBtn.title = t().restart;
    restartBtn.addEventListener("click", function () {
      newChat();
      input.focus();
    });
    tools.append(restartBtn, langBtn, x);
    head.append(av, who, tools);

    msgs = el("div", "pa-msgs");
    msgs.setAttribute("role", "log");
    msgs.setAttribute("aria-live", "polite");

    chipsWrap = el("div", "pa-chips");
    chipsWrap.hidden = true;

    const note = el("p", "pa-note", llmEnabled() ? t().note + " " + t().llmNote : t().note);

    form = el("form", "pa-form");
    input = el("input");
    input.type = "text";
    input.autocomplete = "off";
    input.placeholder = t().ph;
    input.setAttribute("aria-label", t().ph);
    const send = el("button", "pa-send");
    send.type = "submit";
    send.setAttribute("aria-label", t().send);
    send.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>';
    form.append(input, send);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v || busy) return;
      input.value = "";
      onUserText(v);
    });

    const hint = el("p", "pa-hint", lang === "ar" ? "بيفهم من كلامك — اكتب بالعربي أو الإنجليزي" : "Understands what you type — Arabic or English");
    hint.id = "pa-hint";
    if (S.hinted) hint.hidden = true;
    panel.append(head, msgs, note, hint, form);
    document.body.appendChild(panel);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) toggle(false);
    });
  }

  /* ===== 7. رسم الرسايل ===== */
  function scrollDown() {
    try {
      msgs.scrollTo({ top: msgs.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
    } catch (e) {
      msgs.scrollTop = msgs.scrollHeight;
    }
  }

  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function setStatus(kind) {
    if (!statusEl) return;
    const map = t().st || {};
    statusEl.textContent = map[kind] || t().status;
  }

  /* كتابة الرد حرف حرف (≤ ٧٠٠ مللي) */
  function typeInto(node, html) {
    if (reduceMotion) {
      node.innerHTML = html;
      scrollDown();
      return Promise.resolve();
    }
    const plain = html;
    const total = Math.min(620, Math.max(220, plain.length * 8));
    const tick = 24;
    node.classList.add("pa-streaming");
    const per = Math.max(1, Math.ceil(plain.length / (total / tick)));
    let i = 0;
    setStatus("type");
    return new Promise((resolve) => {
      const id = setInterval(() => {
        i += per;
        node.textContent = plain.slice(0, i);
        scrollDown();
        if (i >= plain.length) {
          clearInterval(id);
          node.innerHTML = html;
          node.classList.remove("pa-streaming");
          setStatus("on");
          scrollDown();
          resolve();
        }
      }, tick);
    });
  }

  function bubble(text, who, silent) {
    const force = typeof text === "string" && text.indexOf("__FORCE__") === 0;
    if (force) text = text.slice(9);
    const isBot = (who || "bot") === "bot";
    const m = el("p", "pa-msg " + (who || "bot"));
    if (isBot) {
      const row = el("div", "pa-row");
      const av2 = el("img", "pa-msg-av");
      av2.src = CFG.portrait;
      av2.alt = "";
      av2.width = 26;
      av2.height = 26;
      row.append(av2, m);
      msgs.appendChild(row);
    } else {
      msgs.appendChild(m);
    }
    scrollDown();
    if (!silent && !force && (who || "bot") === "bot" && typeof saidBefore === "function" && saidBefore(text)) {
      const alt = typeof nextNudge === "function" ? nextNudge() : "";
      if (alt && !saidBefore(alt)) text = alt;
    }
    if (!silent) {
      if ((who || "bot") === "bot" && typeof markSaid === "function") markSaid(text);
      S.log = (S.log || []).concat([{ who: who || "bot", html: text }]);
      save();
    }
    if (who === "user" || reduceMotion || silent) {
      m.innerHTML = text;
      scrollDown();
      return Promise.resolve(m);
    }
    return typeInto(m, text).then(() => m);
  }

  function typing() {
    const ty = el("div", "pa-think");
    ty.innerHTML =
      '<img class="pa-msg-av" src="' + CFG.portrait + '" alt="" width="26" height="26">' +
      '<span class="pa-think-bub"><em>' + (lang === "ar" ? "بيفكر…" : "Thinking…") + "</em><i></i><i></i><i></i></span>";
    msgs.appendChild(ty);
    scrollDown();
    return ty;
  }

  /* طابور: كل ردود البوت بتمشي بالترتيب مهما كتب العميل بسرعة */
  let chain = Promise.resolve();
  function enqueue(fn) {
    chain = chain.then(fn).catch(() => {});
    return chain;
  }

  function say(lines, delay, noTyping) {
    return enqueue(
      () =>
        new Promise((resolve) => {
          const ty = noTyping ? null : typing();
          setStatus("think");
          setTimeout(() => {
            if (ty) ty.remove();
            const arr = Array.isArray(lines) ? lines : [lines];
            (async () => {
              for (let i = 0; i < arr.length; i++) await bubble(arr[i], "bot");
              setStatus("on");
              resolve();
            })();
          }, delay == null ? 520 : Math.min(900, delay));
        })
    );
  }

  function suggestNext() {
    if (["name", "phone", "details", "review", "done"].indexOf(S.step) > -1) return;
    const ar = lang === "ar";
    const base = {
      store: ar ? ["بكام المتجر؟", "كام ياخد وقت؟", "كلمني على واتساب"] : ["How much for a store?", "How long does it take?", "Message me on WhatsApp"],
      landing: ar ? ["بكام اللاندنج؟", "ممكن أشوف شغل زي كده؟", "كلمني على واتساب"] : ["How much for a landing page?", "Can I see similar work?", "Message me on WhatsApp"],
      system: ar ? ["بكام النظام؟", "فيه مثال لنظام شغال؟", "كلمني على واتساب"] : ["How much for a system?", "Any live example?", "Message me on WhatsApp"],
      portfolio: ar ? ["بكام الموقع الشخصي؟", "ممكن أشوف أعمالك؟", "كلمني على واتساب"] : ["How much for a personal site?", "Can I see your work?", "Message me on WhatsApp"],
      support: ar ? ["الصيانة بكام؟", "بتصلّح إيه بالظبط؟", "كلمني على واتساب"] : ["What does support cost?", "What do you fix?", "Message me on WhatsApp"],
    };
    const list = (base[S.type] || (ar ? ["بكام المتجر؟", "بتعمل إيه بالظبط؟", "كلمني على واتساب"] : ["How much for a store?", "What do you build?", "Message me on WhatsApp"]))
      .filter(function (x) { return !saidBefore(x); })
      .slice(0, 3);
    if (!list.length) return;
    chipsNow(list.map(function (x) { return [x, x]; }), function (id) { onUserText(id); });
  }

  function chips(list, onPick) {
    return enqueue(() => chipsNow(list, onPick));
  }

  function chipsNow(list, onPick) {
    chipsWrap.innerHTML = "";
    list.forEach(([id, label]) => {
      const b = el("button", "pa-chip", label);
      b.type = "button";
      b.addEventListener("click", () => {
        chipsWrap.hidden = true;
        chipsWrap.innerHTML = "";
        onPick(id, label);
      });
      chipsWrap.appendChild(b);
    });
    chipsWrap.hidden = false;
    msgs.appendChild(chipsWrap);
    scrollDown();
  }

  function clearChips() {
    chipsWrap.hidden = true;
    chipsWrap.innerHTML = "";
  }

  function card(w) {
    return enqueue(() => cardNow(w));
  }

  function cardNow(w) {
    const a = el("a", "pa-card");
    a.href = w.url;
    a.target = "_blank";
    a.rel = "noopener";
    const im = el("img");
    im.src = w.img;
    im.alt = "";
    im.loading = "lazy";
    im.width = 84;
    im.height = 62;
    const b = el("div", "pa-cb");
    const tt = el("b", null, w.name[lang]);
    const tg = el("small", null, w.tag[lang]);
    b.append(tt, tg);
    const go = el("span", "pa-go", lang === "ar" ? "شوف" : "View");
    a.append(im, b, go);
    msgs.appendChild(a);
    scrollDown();
    if (!cardNow.silent) {
      S.log = (S.log || []).concat([{ card: { img: w.img, name: w.name, tag: w.tag, url: w.url } }]);
      save();
    }
  }

  function summaryCard() {
    return enqueue(() => summaryCardNow());
  }

  function summaryCardNow() {
    const box = el("div", "pa-sum");
    const dl = el("dl");
    const row = (k, v) => {
      if (!v) return;
      const dt = el("dt", null, k);
      const dd = el("dd", null, v);
      dl.append(dt, dd);
    };
    row(t().labels.name, S.name);
    row(t().labels.phone, S.phone);
    row(t().labels.want, typeLabel(S.type));
    row(t().labels.answers, S.answers.map((a) => a.a).join(" · "));
    row(t().labels.details, S.details);
    box.appendChild(dl);
    msgs.appendChild(box);
    scrollDown();
  }

  function typeLabel(id) {
    const hit = t().types.find((x) => x[0] === id);
    return hit ? hit[1] : "";
  }

  /* ===== 8. الخطوات ===== */
  function runStep() {
    clearChips();
    const st = S.step;
    if (st === "start") return stepStart();
    if (st === "q") return stepQuestion();
    if (st === "show") return stepShow();
    if (st === "name") return stepName();
    if (st === "phone") return stepPhone();
    if (st === "details") return stepDetails();
    if (st === "review") return stepReview();
    if (st === "done") return stepDone();
    return stepStart();
  }

  function stepStart() {
    busy = true;
    const first = !S.greeted;
    S.greeted = true;
    save();
    say(first ? [t().hello, t().q1] : [t().q1]).then(() => {
      busy = false;
      chips(t().types, (id) => pickType(id));
    });
  }

  function pickType(id) {
    S.type = id === "other" ? "other" : id;
    S.answers = [];
    S.step = "q";
    save();
    bubble(typeLabel(id), "user");
    const qs = t().questions[S.type] || [];
    if (!qs.length) {
      S.step = "show";
      save();
      return runStep();
    }
    runStep();
  }

  function stepQuestion() {
    const qs = t().questions[S.type] || [];
    const F = S.facts || {};
    const skipped = [];
    while (S.answers.length < qs.length && F[qs[S.answers.length].key] && !S.answers.some((a) => a.k === qs[S.answers.length].key)) {
      const qk = qs[S.answers.length];
      S.answers.push({ k: qk.key, a: F[qk.key] });
      skipped.push(F[qk.key]);
      save();
    }
    const i = S.answers.length;
    if (i >= qs.length) {
      S.step = "show";
      save();
      return runStep();
    }
    const q = qs[i];
    busy = true;
    let line = q.q;
    S.asked = S.asked || {};
    if (S.asked[line]) line += t().qRetry;
    S.asked[line] = true;
    save();
    const lines = skipped.length ? [t().gotIt(skipped.join(" · ")), line] : [line];
    say(lines).then(() => {
      busy = false;
      chips(q.chips, (id, label) => answer(label));
    });
  }

  function answer(label) {
    bubble(label, "user");
    S.answers.push({ k: (t().questions[S.type] || [])[S.answers.length]?.key || "", a: label });
    save();
    const qs = t().questions[S.type] || [];
    if (S.answers.length >= qs.length) {
      S.step = "show";
      save();
      runStep();
    } else {
      stepQuestion();
    }
  }

  function priceLine() {
    const p = PRICE[S.type] || PRICE.other;
    if (p.custom) return S.type === "portfolio" ? t().pricePortfolio : t().priceCustom;
    return p.hourly ? t().priceHourly(p.from) : t().priceTitle(p.from.toLocaleString("en-US"));
  }

  function stepShow() {
    busy = true;
    const list = WORKS[S.type] || WORKS.other;
    const p = PRICE[S.type] || PRICE.other;
    say(t().simTitle, 420)
      .then(() => {
        list.slice(0, 2).forEach(card);
        const lines = [priceLine(), t().daysLabel(p.days[lang])];
        if (!p.custom) lines.push(t().priceNote);
        return say(lines, 620);
      })
      .then(() => {
        if (S.type === "store" || S.type === "landing" || S.type === "system") {
          return say(t().planNote, 480);
        }
      })
      .then(() => {
        busy = false;
        S.step = "name";
        save();
        return say(t().askName, 420);
      })
      .then(() => {
        input.focus();
      });
  }

  function stepName() {
    input.placeholder = lang === "ar" ? "اسمك" : "Your name";
  }

  function stepPhone() {
    input.placeholder = "01xxxxxxxxx";
    input.inputMode = "tel";
  }

  function stepDetails() {
    input.placeholder = lang === "ar" ? "مثال: محل حلويات في العمرانية، عايز متجر بصور المنتجات والأسعار" : "e.g. a sweets shop, I want a store with photos and prices";
    chips([[lang === "ar" ? "اختصرها" : "Skip", t().skip]], () => {
      S.details = lang === "ar" ? "مفيش تفاصيل إضافية" : "No extra details";
      S.step = "review";
      save();
      runStep();
    });
  }

  function stepReview() {
    busy = true;
    say(t().review, 380).then(() => {
      summaryCard();
      busy = false;
      chips(
        [
          ["send", t().send],
          ["edit", t().edit],
        ],
        (id) => {
          if (id === "send") submit();
          else {
            S.step = "name";
            S.name = "";
            S.phone = "";
            S.details = "";
            save();
            say(t().askName).then(() => {
              stepName();
              input.focus();
            });
          }
        }
      );
    });
  }

  function stepDone() {
    const p = PRICE[S.type] || PRICE.other;
    say([t().ok(S.name, S.phone), t().ok2], 420).then(() => {
      const a = el("a", "pa-chip", t().waBtn);
      a.href = waLink();
      a.target = "_blank";
      a.rel = "noopener";
      a.style.textDecoration = "none";
      a.style.display = "inline-block";
      chipsWrap.innerHTML = "";
      chipsWrap.appendChild(a);
      chipsWrap.hidden = false;
      msgs.appendChild(chipsWrap);
      const r = el("button", "pa-chip", t().restart);
      r.type = "button";
      r.addEventListener("click", () => {
        S = fresh();
        S.greeted = false;
        save();
        msgs.innerHTML = "";
        runStep();
      });
      chipsWrap.appendChild(r);
      scrollDown();
    });
  }

  /* ===== 8ب. لينكات موثوقة: أي لينك مش في القايمة دي بيتشال من ردود المساعد ===== */
  const SAFE_LINKS = [
    "https://ahmedhassanhamed.github.io/",
    "https://ahmedhassanhamed.github.io/AhmedHassanHamed/",
    "https://ahmedhassanhamed.github.io/AhmedHassanHamed/work.html",
    "https://ahmedhassanhamed.github.io/AhmedHassanHamed/services.html",
    "https://ahmedhassanhamed.github.io/AhmedHassanHamed/contact.html",
    "https://ahmedhassanhamed.github.io/AhmedHassanHamed/about.html",
    "https://ahmedhassanhamed.github.io/shabaka/",
    "https://ahmedhassanhamed.github.io/demos/abu-hussein.html",
    "https://ahmedhassanhamed.github.io/demos/eshraq-optics.html",
    "https://ahmedhassanhamed.github.io/demos/cute-kids-system.html",
    "https://ahmedhassanhamed.github.io/demos/tanwir/",
    "https://ahmedhassanhamed.github.io/Shamaet-Nour-Store/",
    "https://ahmedhassanhamed.github.io/CV_Builder/",
    "https://wa.me/201147729020",
  ];

  function sanitizeLinks(html) {
    return String(html).replace(/https?:\/\/[^\s"'<>)]+/g, function (u) {
      const clean = u.replace(/[.,،؛;]+$/, "");
      const ok = SAFE_LINKS.some(function (x) {
        return clean === x || clean === x.replace(/\/$/, "");
      });
      return ok ? u : "";
    });
  }

  /* ===== 9. فهم الكلام الحر والرد عليه ===== */
  const TYPE_WORDS = [
    ["portfolio", ["موقع شخصي", "سايت شخصي", "بورتفوليو", "بورتفولیو", "portfolio", "personal site", "personal website", "سيرة ذاتية", "سيرتي الذاتية", "cv", "resume"]],
    ["support", ["تعديل", "أعدل", "اعدل", "أعدّل", "صيانة", "أصلح", "اصلح", "تصليح", "fix", "maintain", "maintenance", "support", "عندي موقع", "موقع موجود", "موقع شغال", "موقع قديم"]],
    ["store", ["متجر", "ستور", "شوب", "store", "shop", "e-commerce", "ecommerce", "سلة", "cart", "طلبات أونلاين", "بيع منتجات"]],
    ["system", ["نظام", "سيستم", "system", "لوحة تحكم", "داشبورد", "dashboard", "إدارة", "ادارة", "حضور", "attendance", "مخزون", "inventory", "crm", "فواتير"]],
    ["other", ["شابكة", "شبكة", "منصة", "platform"]],
    ["landing", ["لاندنج", "لاندينج", "landing", "صفحة", "صفحه", "page", "موقع", "سايت", "site", "website", "ويب سايت", "web"]],
  ];
  const UNSURE_WORDS = ["مش متأكد", "مش متاكد", "مش متأكدة", "مش عارف", "مش عارفه", "مش عارفة", "محتار", "مش فاهم", "not sure", "dont know", "don't know", "no idea", "no clue"];
  const CATS = [
    ["أكل وحلويات", ["حلويات", "حلواني", "كيك", "مخبوزات", "أكل", "اكل", "مطعم", "طعام", "sweets", "cake", "food", "bakery", "restaurant"]],
    ["ملابس وأحذية", ["ملابس", "هدوم", "أحذية", "احذية", "جزم", "شنط", "clothing", "clothes", "shoes", "bags", "fashion"]],
    ["مستحضرات تجميل", ["مستحضرات", "تجميل", "مكياج", "عطور", "beauty", "makeup", "cosmetics", "perfume"]],
    ["إلكترونيات", ["إلكترونيات", "الكترونيات", "موبايلات", "لابتوب", "electronics", "phones", "laptops"]],
  ];
  const INTENT_WORDS = {
    price: ["بكام", "بكم", "السعر", "سعر", "تكلفة", "كام جنيه", "كام ج", "price", "cost", "how much"],
    time: ["مدة", "امتى", "متى", "تسليم", "وقت", "how long", "delivery", "timeline", "هيخلص", "يخلص"],
    pay: ["دفع", "مقدم", "فودافون", "انستاباي", "إنستاباي", "تحويل", "pay", "deposit", "instapay", "فيزا"],
    rev: ["تعديلات", "تغيير", "revision", "changes"],
    lang: ["انجليزي", "إنجليزي", "لغتين", "english", "bilingual"],
    support: ["صيانة", "دعم", "متابعة", "maintenance"],
    works: ["أعمال", "اعمال", "بورتفوليو", "portfolio", "examples", "معرض أعمال"],
    wa: ["واتساب", "whatsapp", "رقم", "تكلم", "اتكلم", "call"],
    who: ["مين احمد", "مين أحمد", "who is", "about ahmed"],
    thanks: ["شكرا", "شكرًا", "تسلم", "thanks", "thank you", "ok", "okay", "تمام", "اوك", "أوك"],
    hi: ["السلام عليكم", "السلام", "اهلا", "أهلا", "هاي", "hello", "hi", "hey"],
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function detectType(text) {
    const s = " " + text.toLowerCase() + " ";
    if (UNSURE_WORDS.some((w) => s.includes(w))) return { id: "unsure", weak: false };
    for (let i = 0; i < TYPE_WORDS.length; i++) {
      const id = TYPE_WORDS[i][0];
      if (TYPE_WORDS[i][1].some((w) => s.includes(w))) {
        const weak = id === "landing" && !/لاندنج|لاندينج|landing|صفحة|صفحه|page|ويب|website/.test(s);
        return { id: id, weak: weak };
      }
    }
    return null;
  }

  function detectAll(text) {
    const s = " " + text.toLowerCase().trim() + " ";
    const set = new Set();
    Object.keys(INTENT_WORDS).forEach((k) => {
      if (k === "thanks" || k === "hi") return;
      if (INTENT_WORDS[k].some((w) => s.includes(w))) set.add(k);
    });
    const bare = text.trim().toLowerCase().replace(/[!.,؟?\s]+/g, "");
    if (/^(تمام|شكرا|شكرًا|تسلم|اوك|أوك|ok|okay|thanks|thankyou|thankyouverymuch)$/.test(bare)) set.add("thanks");
    if (/^(السلامعليكم|السلام|اهلا|أهلا|هاي|hello|hi|hey)$/.test(bare)) set.add("hi");
    return set;
  }

  function extractFacts(text, F) {
    const s = " " + text.toLowerCase() + " ";
    const has = (arr) => arr.some((w) => s.includes(w));
    if (!F.product) for (let i = 0; i < CATS.length; i++) if (has(CATS[i][1])) { F.product = CATS[i][0]; break; }
    if (!F.lang) {
      if (has(["عربي وإنجليزي", "عربي وانجليزي", "لغتين", "انجليزي", "إنجليزي", "english", "bilingual"])) F.lang = lang === "ar" ? "عربي وإنجليزي" : "Arabic and English";
      else if (has(["عربي بس", "بالعربي", "arabic only"])) F.lang = lang === "ar" ? "عربي بس" : "Arabic only";
    }
    const m = s.match(/(\d{1,4})\s*(منتج|منتجات|صنف|أصناف|product|products)/);
    if (m && !F.count) {
      const n = parseInt(m[1], 10);
      F.count = n < 10 ? (lang === "ar" ? "أقل من 10" : "Under 10") : n <= 30 ? (lang === "ar" ? "من 10 لـ 30" : "10 to 30") : lang === "ar" ? "أكتر من 30" : "Over 30";
    }
    if (!F.for) {
      if (has(["حضانة", "مدرسة", "school", "nursery"])) F.for = lang === "ar" ? "حضانة أو مدرسة" : "Nursery or school";
      else if (has(["عيادة", "clinic"])) F.for = lang === "ar" ? "عيادة" : "Clinic";
      else if (has(["محل", "مخزن", "store room"])) F.for = lang === "ar" ? "محل أو مخزن" : "Shop or store room";
      else if (has(["شركة", "company"])) F.for = lang === "ar" ? "شركة" : "Company";
    }
    const b = s.match(/(\d{3,6})\s*(ج|جنيه|egp|pounds?)/) || s.match(/(?:ميزانيتي|ميزانيتى|ميزانية|budget|معايا)\s*(?:حوالي|حوالى|about)?\s*(\d{3,6})/);
    if (b && !F.budget) F.budget = b[1];
    return F;
  }

  function priceAnswers() {
    if (!S.type) return [t().priceAll];
    const p = PRICE[S.type] || PRICE.other;
    return p.custom ? [priceLine()] : [priceLine(), t().priceNote];
  }

  function daysAnswer() {
    const p = PRICE[S.type] || PRICE.landing;
    return t().daysLabel(p.days[lang]) + (lang === "ar" ? " من أول الموافقة على العرض." : " from approving the quote.");
  }

  function quickFacts(intents) {
    const out = [];
    if (intents.has("price")) out.push(priceAnswers()[0]);
    if (intents.has("time")) out.push(daysAnswer());
    return out;
  }

  function startWithType(id, intents, weak) {
    const prev = S.type;
    S.type = id;
    S.answers = [];
    S.step = "q";
    S.pending = null;
    save();
    const label = typeLabel(id);
    const ack = prev && prev !== id ? t().switchTo(label) : weak ? t().ackWeak : id === "other" ? t().ackOther : t().ackType(label);
    const lines = [ack].concat(intents && intents.size ? quickFacts(intents) : []);
    return say(lines).then(() => runStep());
  }

  function confirmType(id) {
    S.pending = id;
    S.step = "confirm";
    save();
    clearChips();
    busy = true;
    return say(t().confirm(id === "other" ? t().typeOther : typeLabel(id))).then(() => {
      busy = false;
      chips(
        [
          ["__yes", t().yes],
          ["__other", t().noOther],
        ],
        (pick) => {
          if (pick === "__other") {
            S.step = "start";
            S.pending = null;
            save();
            return offerTypes(t().typesPrompt);
          }
          startWithType(id, null);
        }
      );
    });
  }

  function offerTypes(msg) {
    clearChips();
    busy = true;
    return say(msg).then(() => {
      busy = false;
      chips(t().types, (id) => pickType(id));
    });
  }

  function reshowChips() {
    if (S.step === "q") {
      const qs = t().questions[S.type] || [];
      const cur = qs[S.answers.length];
      if (cur) return chips(cur.chips, (id, label) => answer(label));
    }
    if (S.step === "start" || S.step === "confirm") return chips(t().types, (id) => pickType(id));
  }

  /* ===== 9ج. مسار الذكاء (اختياري): لو الـWorker متظبط، الكلام غير المفهوم بيروحله ===== */
  function llmEnabled() {
    return !!(CFG.llm && CFG.llm.url);
  }

  function stateBrief() {
    const parts = [];
    if (S.type) parts.push("نوع الشغل: " + typeLabel(S.type));
    if (S.answers && S.answers.length) parts.push("إجابات العميل: " + S.answers.map(function (a) { return a.a; }).join(" · "));
    if (S.facts && S.facts.product) parts.push("المنتج: " + S.facts.product);
    if (S.facts && S.facts.budget) parts.push("الميزانية: " + S.facts.budget);
    return parts.join(" | ");
  }

  function remember(role, content) {
    S.history = (S.history || []).concat([{ role: role, content: String(content).slice(0, 500) }]).slice(-12);
    save();
  }

  function askLLM(text) {
    if (!llmEnabled()) return Promise.resolve(null);
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = setTimeout(function () { if (ctl) ctl.abort(); }, CFG.llm.timeout || 6000);
    const coach = factsBrief() + " لو الزائر ذكر عملة غير الجنيه اكتب الأرقام بالعملة دي في نفس الرد فورًا (~45/120/280 دولار) قبل أي سؤال. رد بمعلومة وسؤال واحد قصير، مصري بسيط، من غير تكرار، ومتسألش عن الاسم غير لو الزائر طلب يتواصل، ومتناديش الزائر باسم إلا لو هو كتبه بنفسه.";
    const messages = [{ role: "user", content: coach }]
      .concat((S.history || []).slice(-2).map(function (m) { return { role: m.role, content: String(m.content).slice(0, 120) }; }))
      .concat([{ role: "user", content: text }]);
    return fetch(CFG.llm.url, {
      method: "POST",
      headers: Object.assign(
        { "Content-Type": "application/json" },
        CFG.llm.headers || {},
        CFG.llm.useLeadsKey && CFG.leads.key
          ? { apikey: CFG.leads.key, Authorization: "Bearer " + CFG.leads.key }
          : {}
      ),
      body: JSON.stringify({ messages: messages, state: stateBrief() }),
      signal: ctl ? ctl.signal : undefined,
    })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (d) {
        return d && d.reply ? d : null;
      })
      .catch(function () {
        clearTimeout(timer);
        return null;
      });
  }

  function llmFallback(text, st) {
    if (!llmEnabled()) return say(compactAnswer()).then(function () { reshowChips(); });
    clearChips();
    busy = true;
    return askLLM(text).then(function (res) {
      busy = false;
      if (!res) return say(compactAnswer()).then(function () { reshowChips(); });
      if (badReply(res.reply)) {
        const ctx2 = contextAnswer();
        if (ctx2) return ctx2;
        const tt2 = detectTopics(text).filter(function (k) { return KB[k]; })[0];
        if (tt2) return answerTopic(tt2, false, text);
        return say(t().help).then(function () { reshowChips(); });
      }
      remember("assistant", res.reply);
      return say(sanitizeLinks(escapeHtml(res.reply))).then(function () {
        if (res.type && S.type !== res.type) {
          S.type = res.type;
          S.answers = [];
          S.step = "q";
          save();
        }
        if (res.ready) {
          S.step = "name";
          save();
          return say(t().askName);
        }
        if (res.type) return runStep();
        if (st === "q") return reshowChips();
        return chips(t().types, function (id) { pickType(id); });
      });
    });
  }

  /* ===== 9د. معرفة المساعد: كل رد يبدأ بمعلومة، وبعده سؤال واحد ===== */
  const KB = {
    services: {
      ar: ["أحمد بيبني أربع حاجات: صفحة لاندنج بتشرح عرضك وتخلي العميل يكلمك، متجر بيستقبل طلبات على واتساب، نظام إدارة للحضانات والعيادات والمحلات، وصيانة لموقع شغّال بالفعل.", "ومعاهم مواقع شخصية وواجهات عربي/إنجليزي. أنهي واحدة أقرب لشغلك؟"],
      en: ["Ahmed builds four things: landing pages that turn visitors into calls, stores that take orders on WhatsApp, management systems for nurseries, clinics and shops, and maintenance for a live site.", "Plus personal sites and Arabic/English interfaces. Which one is closest to your work?"],
    },
    prices: {
      ar: ["الأسعار المنشورة: صفحة لاندنج تبدأ من 2,500 ج، متجر من 6,500 ج، نظام إدارة من 15,000 ج، والصيانة 150 ج/ساعة.", "الموقع الشخصي سعره بيتحدد حسب حجمه، وأي رقم نهائي بيتكتب في عرض قبل أي دفع. تحب أعرفك على نوع معين؟"],
      en: ["Published prices: a landing page starts at EGP 2,500, a store at 6,500, a management system at 15,000, and support is EGP 150/hour.", "A personal site is priced by its size, and the final number always comes in a written quote before any payment. Want the figure for a specific type?"],
    },
    works: { ar: ["دي أعمال حقيقية تقدر تفتحها وتجربها بنفسك:"], en: ["These are real projects you can open and try yourself:"] },
    why: {
      ar: ["تلات حاجات بتفرّق: كل مشروع بيتصمم من الصفر على مقاس صاحب الشغل مش قالب، والتسليم بلغتين وموبايل أول، والسعر بيتكتب قبل ما نبدأ فمفيش مفاجآت.", "وكمان التعديلين الأولين بعد التسليم مجانيين. تحب تشوف مثال قريب من شغلك؟"],
      en: ["Three things make the difference: every project is designed from scratch around the owner's business, not a template; delivery is bilingual and mobile-first; and the price is written down before work starts.", "The first two revision rounds after handover are free too. Want an example close to your work?"],
    },
    time: { ar: ["المدة التقريبية: صفحة لاندنج ٣–٥ أيام، متجر ٥–٧ أيام، والنظام بيتحدد في العرض حسب الحجم."], en: ["Typical delivery: a landing page 3–5 days, a store 5–7 days, and a system is set in the quote depending on scope."] },
    pay: { ar: ["الدفع ٥٠٪ مقدم والباقي عند التسليم — إنستاباي أو فودافون كاش أو تحويل بنكي. لو الزائر بره مصر، الطريقة بتتفق مع أحمد على واتساب قبل أي دفع."], en: ["Payment is 50% up front and the rest on delivery — InstaPay, Vodafone Cash or bank transfer. If you are outside Egypt, the method is agreed with Ahmed on WhatsApp before any payment."] },
    contact: { ar: ["أحمد على واتساب: +20 114 772 9020، وبيرد عادة في أقل من ٢٤ ساعة. تحب تسيبه اسمك ورقمك هنا وأنا أبلغه؟"], en: ["Ahmed is on WhatsApp: +20 114 772 9020, usually replying within 24 hours. Want to leave your name and number here and I'll pass it on?"] },
    problem: {
      ar: ["لو الموقع واقف أو بطيء أو حاجة فيه باظت، أحمد بيعمل صيانة وإصلاح بـ150 ج/ساعة (أقل من ساعة بتتحسب ساعة)، وبيصلّح السبب مش العَرَض بس.", "قولي إيه اللي بيحصل بالظبط: الصفحة مش بتفتح، ولا الطلبات مش واصلة، ولا الشكل باظ على الموبايل؟"],
      en: ["If the site is down, slow, or something broke, Ahmed does maintenance at EGP 150/hour (one-hour minimum), and fixes the cause, not just the symptom.", "Tell me what's happening exactly: the page won't open, orders aren't arriving, or the layout broke on mobile?"],
    },
    need: {
      ar: ["تمام، فهمت إنك محتاج حل لشغلانة معينة. أحمد بيغطي أغلب اللي بيحتاجه صاحب شغل صغير: صفحة بتشرح الخدمة، متجر بيستقبل طلبات، أو نظام بيمسك الحسابات والحضور.", "قولي شغلك إيه في سطر، وأنا أقولك أنسب حاجة ليه وسعرها التقريبي."],
      en: ["Got it — you need a solution for a specific job. Ahmed covers most of what a small business needs: a page that explains the service, a store that takes orders, or a system that runs accounts and attendance.", "Tell me your business in one line and I'll tell you the closest fit and its rough price."],
    },
    canDo: {
      ar: ["أيوه، ده من ضمن شغله: مواقع ومتاجر وأنظمة وواجهات، عربي وإنجليزي، وربط الطلبات على واتساب أو نموذج.", "قولي التفاصيل وأنا أقولك أقرب حاجة من أعماله ليك."],
      en: ["Yes, that's within his work: sites, stores, systems and interfaces, Arabic and English, with orders wired to WhatsApp or a form.", "Tell me the details and I'll point you to the closest example of his work."],
    },
    cantDo: {
      ar: ["الحاجات دي مش تخصص أحمد: إدارة إعلانات مدفوعة، تصوير، أو هوية بصرية كاملة من الصفر. اللي بيعمله إنه يبني الموقع أو المتجر أو النظام نفسه ويظبط أساسيات الظهور عليه.", "لو مشروعك محتاج حاجة من دول، قولي وأنا أقولك إيه اللي يقدر يعمله بالظبط."],
      en: ["Those aren't Ahmed's specialty: paid ads, photography, or a full brand identity from scratch. What he does is build the site, store or system itself and set up the basics on it.", "If your project needs one of those, tell me and I'll say exactly what he can do."],
    },
    mobileApp: {
      ar: ["أحمد بيبني مواقع ومتاجر وأنظمة بتشتغل على الموبايل زي التطبيق (تفتح من المتصفح وتتثبت على الشاشة)، لكن تطبيق أصلي على App Store أو Play Store مش تخصصه.", "لو اللي محتاجه إن العميل يطلب من الموبايل بسهولة، المتجر أو اللاندنج بيغطي ده. تحب أقولك التفاصيل؟"],
      en: ["Ahmed builds sites, stores and systems that work on mobile like an app — open in the browser and add to the home screen — but a native app on the App Store or Play Store isn't his specialty.", "If what you need is customers ordering easily from their phone, a store or a landing page covers that. Want the details?"],
    },
    big: {
      ar: ["حاجة بحجم أمازون محتاجة فريق وميزانية كبيرة ودفع وشحن ومخازن — مش شغل فرد واحد. اللي أحمد بيعمله هو متجر كامل لشغل صغير أو متوسط: منتجات وأسعار وسلة وطلب على واتساب.", "لو شغلك لسه بيبدأ، ده أنسب وأرخص بكتير. تحب أقولك السعر والمدة؟"],
      en: ["Something the size of Amazon needs a team, a big budget, payments, shipping and warehouses — not one developer. What Ahmed builds is a complete store for a small or mid-size business: products, prices, cart and WhatsApp ordering.", "If your business is still starting, that's far better value. Want the price and timeline?"],
    },
    who: {
      ar: ["أحمد حسن، مطوّر واجهات أمامية من الجيزة. بيبني صفحات لاندنج ومتاجر وأنظمة إدارة بالعربي والإنجليزي، وبيشتغل مع عملاء على مستقل وخمسات ونفذلي كمان."],
      en: ["Ahmed Hassan, a front-end developer from Giza. He builds landing pages, stores and management systems in Arabic and English, and works with clients on Mostaql, Khamsat and Nafezly too."],
    },
  };

  const TOPIC_WORDS = [
    ["problem", ["مشكلة", "مش شغال", "واقف", "بطيء", "بطئ", "عطل", "باظ", "مش بيفتح", "error", "bug", "broken", "down", "حل ليها", "اصلح", "أصلح", "تصليح", "إصلاح", "اصلاح", "repair"]],
    ["prices", ["بكام", "بكم", "السعر", "سعر", "أسعار", "اسعار", "تكلفة", "كام", "price", "pricing", "cost", "how much", "ميزانية", "budget"]],
    ["works", ["أعمالك", "اعمالك", "أعمال", "اعمال", "أمثلة", "امثلة", "نماذج", "بورتفوليو", "portfolio", "examples", "لينك", "link"]],
    ["why", ["ليه أختار", "ليه اختار", "إيه اللي يفرق", "ايه اللي يفرق", "مميزات", "why you", "why choose", "أحسن من", "احسن من"]],
    ["time", ["مدة", "امتى", "إمتى", "تسليم", "وقت", "هياخد", "ياخد", "أيام", "ايام", "how long", "timeline", "days", "how many days"]],
    ["pay", ["دفع", "مقدم", "فودافون", "انستاباي", "إنستاباي", "تحويل", "deposit", "instapay"]],
    ["contact", ["رقم", "واتساب", "whatsapp", "تواصل", "أكلمه", "اكلمه", "أكلم أحمد", "اكلم احمد", "إزاي أكلم", "ازاي اكلم", "رقمه", "سيبلي رقمه", "إيميل", "ايميل", "email", "contact"]],
    ["services", ["بتعمل إيه", "بتعمل ايه", "اللي بتعمله", "خدماتك", "خدمات", "بتقدم إيه", "بتقدم ايه", "what do you do", "services", "إيه شغلك", "ايه شغلك", "شغلك إيه"]],
    ["who", ["مين أحمد", "مين احمد", "مين حضرتك", "who is", "about ahmed"]],
    ["cantDo", ["إعلانات", "اعلانات", "فيسبوك ادز", "سوشيال", "سيو", "seo", "تصوير", "لوجو", "شعار", "هوية بصرية", "ads"]],
    ["mobileApp", ["تطبيق موبايل", "تطبيقات", "mobile app", "mobile apps", "app store", "play store", "بلاي ستور", "ios app", "android app"]],
    ["big", ["زي أمازون", "زي امازون", "بحجم أمازون", "like amazon", "نون", "سوق.كوم", "marketplace"]],
    ["canDo", ["تقدر تعمل", "ممكن تعمل", "تعرف تعمل", "جمعية", "جمعيات", "خيرية", "مؤسسة", "charity", "ngo", "non-profit"]],
    ["budget", ["ميزانيتي", "ميزانية", "budget", "أقدر أدفع", "اقدر ادفع"]],
    ["cheaper", ["أرخص", "ارخص", "غالي", "غالى", "عرض تاني", "عرض تانى", "cheaper", "expensive", "another quote"]],
    ["installment", ["تقسيط", "أقساط", "اقساط", "installment", "على مرتين"]],
    ["business", ["محل", "مطعم", "كافيه", "صيدلية", "عيادة", "حضانة", "مدرسة", "شركة", "مغسلة", "جيم", "shop", "store", "restaurant", "clinic", "pharmacy", "nursery"]],
    ["need", ["محتاج", "محتاجة", "عايز حل", "عاوز حل", "مش عارف أبدأ", "مش عارف ابدأ", "محتار"]],
    ["thanks", ["شكرا", "شكرًا", "تسلم", "thanks", "thank you"]],
  ];

  function normText(t) { return String(t || "").replace(/[\u200f\u200e\s]+/g, " ").trim(); }
  function saidBefore(line) {
    const n = normText(line);
    return (S.said || []).some(function (x) { return normText(x) === n; });
  }
  function markSaid(line) { S.said = (S.said || []).concat([String(line)]).slice(-60); save(); }
  function detectTopics(text) {
    const s = " " + normText(text).toLowerCase() + " ";
    const out = [];
    TOPIC_WORDS.forEach(function (pair) { if (pair[1].some(function (w) { return s.indexOf(w) > -1; })) out.push(pair[0]); });
    return out;
  }
  function kbLines(topic, useLang) {
    const entry = KB[topic];
    if (!entry) return [];
    const l = useLang || lang;
    return (entry[l] || entry.ar || []).slice();
  }
  function freshLines(lines) { return lines.filter(function (l) { return !saidBefore(l); }); }
  function freshOr(lines, alt) {
    const l = freshLines(lines);
    return l.length ? l : [alt];
  }
  function leadAsk() {
    return lang === "ar"
      ? "نبدأ من اللي يهمك: سيب اسمك ورقمك وأحمد يرد عليك بالسعر النهائي، أو قولي تفاصيل أكتر وأنا أكمّل معاك."
      : "Let's move it forward: leave your name and number and Ahmed replies with the final price, or give me more detail and I'll continue.";
  }

  function shortPrices() {
    return lang === "ar"
      ? "الأسعار المنشورة: لاندنج من 2,500 ج، متجر من 6,500 ج، نظام من 15,000 ج، وصيانة 150 ج/ساعة. تحب نبدأ بأنهي نوع؟"
      : "Published prices: landing from EGP 2,500, store from 6,500, system from 15,000, support EGP 150/hour. Which type shall we start with?";
  }
  function nextNudge() {
    const list = t().nudges || [];
    for (let i = 0; i < list.length; i++) if (!saidBefore(list[i])) return list[i];
    return list[0] || "";
  }
  function replyLang(text) {
    const t = String(text || "");
    const latin = (t.match(/[A-Za-z]/g) || []).length;
    const arabic = (t.match(/[\u0600-\u06FF]/g) || []).length;
    return latin > arabic ? "en" : "ar";
  }

  function budgetAnswer() {
    const b = parseInt((S.facts || {}).budget || "0", 10);
    const ar = lang === "ar";
    if (!b) return [shortPrices()];
    const start = S.type && PRICE[S.type] && PRICE[S.type].from ? PRICE[S.type].from : 2500;
    if (b < 2500) return ar
      ? ["ميزانيتك " + b + " ج أقل من أقل سعر منشور (اللاندنج من 2,500 ج). أقرب حل: صفحة صغيرة بأساس واحد ونكبر بعدين، والسعر النهائي بيتكتب في عرض قبل أي دفع.", "تحب أحمد يكلمك يناقش الأوفر ليك؟ سيب اسمك ورقمك."]
      : ["Your budget of EGP " + b + " is below the lowest published price (a landing page starts at EGP 2,500). The closest fit is a small one-section page now and grow later, with the final price in a written quote before any payment.", "Want Ahmed to call you and work out the cheapest path? Leave your name and number."];
    if (!S.type) return ar
      ? ["ميزانيتك " + b + " ج: اللاندنج تبدأ من 2,500 ج وتدخل فيها، المتجر من 6,500 ج والنظام من 15,000 ج أعلى من الميزانية دي.", "أنسب بداية: صفحة لاندنج بتعرض شغلك وتخلي العميل يكلمك. تحب نمشي فيها؟"]
      : ["With EGP " + b + ": a landing page starts at 2,500 and fits, a store starts at 6,500 and a system at 15,000, both above that budget.", "The best start is a landing page that shows your work and gets the call. Shall we go with that?"];
    if (!ar) return ["Your budget of EGP " + b + " is workable — what matters is scoping the size so the final price stays inside it.", "The final price comes in a written quote before any payment. Shall we start with the type of work?"];
    if (start && b < start) {
      return [
        "ميزانيتك " + b + " ج، و" + typeLabel(S.type) + " يبدأ من " + start + " ج — الفرق بيتغطى لو قللنا الحجم أو قسمنا الدفع.",
        "أقرب حاجة لميزانيتك: صفحة لاندنج تبدأ من 2,500 ج بتعرض شغلك وتخلي العميل يكلمك. تحب نمشي في ده؟",
      ];
    }
    return ["ميزانيتك " + b + " ج مناسبة لنطاق كويس — المهم نحدد الحجم بدقة عشان السعر النهائي يفضل في الحدود دي.", "السعر النهائي بيتكتب في عرض قبل أي دفع. تحب نبدأ بتحديد نوع الشغل؟"];
  }

  function cheaperAnswer() {
    const ar = lang === "ar";
    return ar
      ? ["عرض أرخص مش غلط في حد ذاته، بس الفرق بيبان بعد التسليم: هل بيشمل نسخة إنجليزي، وتعديلات، ودعم بعد ما الموقع يطلع؟ أحمد بيسلّم بلغتين والتعديلين الأولين مجانيين والسعر مكتوب قبل ما نبدأ.", "ابعتلي اللي العرض التاني بيشمله وأنا أقولك الفرق بالظبط."]
      : ["A cheaper quote isn't wrong by itself; the difference shows after delivery: does it include the English version, revisions, and support once the site is live? Ahmed delivers bilingual work, the first two revision rounds are free, and the price is written before we start.", "Send me what the other quote includes and I'll tell you the exact difference."];
  }

  function installmentAnswer() {
    const ar = lang === "ar";
    return ar ? ["الدفع ٥٠٪ مقدم والباقي عند التسليم، وممكن نقسم الباقي على مرتين بالاتفاق. مش نظام أقساط شهري طويل."] : ["Payment is 50% up front and the rest on delivery, and we can split the balance into two by agreement. It isn't a long monthly instalment plan."];
  }

  function businessAnswer(hint) {
    const ar = lang === "ar";
    const h = hint || "";
    const isFood = /مطعم|كافيه|كافي|حلويات|مخبز|اكل|أكل|restaurant|cafe|bakery/i.test(h);
    const isHealth = /عيادة|صيدلية|clinic|pharmacy|دكتور/i.test(h);
    const isSchool = /حضانة|مدرسة|nursery|school/i.test(h);
    const isShop = /محل|متجر|shop|store/i.test(h);
    if (!ar) return ["Most small businesses need one of three things: a page that explains the service and gets the call, a store that takes orders, or a system that runs the accounts.", "Tell me your type of business and I'll name the closest fit and its price."];
    if (isHealth) return ["عيادة محتاجة حاجة بسيطة وسريعة: صفحة بتعرض التخصص والمواعيد وزرار حجز على واتساب، أو نظام بيمسك المواعيد والملفات.", "اللاندنج تبدأ من 2,500 ج والنظام من 15,000 ج. تحب نبدأ بأنهي واحدة؟"];
    if (isSchool) return ["الحضانات أكتر حاجة بتفرق معاها: نظام بيمسك الحضور والمدفوعات والمتأخرات وتقرير لولي الأمر.", "النظام يبدأ من 15,000 ج، ولو لسه في البداية صفحة لاندنج من 2,500 ج تكفي. تحب نبدأ بأنهي واحدة؟"];
    if (isFood) return ["المطعم أنسب حاجة ليه: صفحة بمنيو وأسعار وزرار طلب على واتساب، أو متجر كامل لو المنتجات كتير.", "اللاندنج من 2,500 ج والمتجر من 6,500 ج. كام صنف تقريبًا عندك؟"];
    if (isShop) return ["المحل الصغير أنسب حاجة ليه صفحة بتعرض اللي بتبيعه وأسعاره ورقمك، أو متجر لو عايز العميل يطلب ويختار بنفسه.", "اللاندنج من 2,500 ج والمتجر من 6,500 ج. بتبيع إيه بالظبط؟"];
    return ["تمام، أغلب أصحاب الشغل الصغير محتاجين واحدة من تلاتة: صفحة بتشرح الخدمة وتخلي العميل يكلمك، متجر بيستقبل طلبات، أو نظام بيمسك الحسابات.", "قولي نوع شغلك وأنا أحدد أنسب واحدة وسعرها."];
  }

  const REAL_WA = "1147729020";
  const PUBLISHED = [2500, 6500, 15000, 150, 500, 900, 1500];

  function badReply(reply) {
    const r = String(reply || "");
    // رقم تليفون أو إيميل مخترع
    const phones = r.match(/(\+?\d[\d\s\-()]{6,}\d)/g) || [];
    for (let i = 0; i < phones.length; i++) {
      const d = phones[i].replace(/\D/g, "");
      if (d.length >= 8 && d.indexOf(REAL_WA) === -1) return true;
    }
    if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(r)) return true;
    // سعر مخترع
    const usdNums = (r.match(/\$\s*(\d{1,4})|(\d{1,4})\s*(دولار|dollar|usd)/gi) || []);
    const usdOk = [usd(2500), usd(6500), usd(15000)];
    for (let i = 0; i < usdNums.length; i++) {
      const n = parseInt(usdNums[i].replace(/[^\d]/g, ""), 10);
      if (!n) continue;
      const near = usdOk.some(function (v) { return n >= v * 0.75 && n <= v * 1.3; });
      if (!near && n > 8) return true;
    }
    const money = r.match(/(\d[\d,\.]{2,})\s*(ج|جنيه|egp|pounds?)/gi) || [];
    for (let i = 0; i < money.length; i++) {
      const n = parseInt(money[i].replace(/[^\d]/g, ""), 10);
      if (n && PUBLISHED.indexOf(n) === -1 && n !== 100 && n !== 2000) return true;
    }
    // اختراع تقني/قصص
    if (/htaccess|wp-content|بلوجن|داتابيز|database|سيرفر|استضافة/i.test(r) && !/htaccess|plugin|سيرفر|استضافة|database/i.test(reply)) return true;
    return false;
  }

  function contactShort() {
    const ar = lang === "ar";
    S.contactN = (S.contactN || 0) + 1;
    save();
    const arLines = [
      "الرقم: +20 114 772 9020 على واتساب.",
      "+20 114 772 9020 — واتساب أحمد، وممكن تكتب اسمك ورقمك هنا وأنا أوصّله.",
      "على واتساب: +20 114 772 9020. تحب أحمد يكلمك؟ اكتب اسمك ورقمك.",
    ];
    const enLines = [
      "The number: +20 114 772 9020 on WhatsApp.",
      "+20 114 772 9020 — Ahmed's WhatsApp, or leave your name and number here and I'll pass it on.",
      "WhatsApp: +20 114 772 9020. Want Ahmed to call you? Write your name and number.",
    ];
    const list = ar ? arLines : enLines;
    return "__FORCE__" + list[(S.contactN - 1) % list.length];
  }

  function offerLead() {
    const ar = lang === "ar";
    S.step = "consent";
    save();
    return say([ar ? "لو تحب، أسجّل اسمك ورقمك ويبقى أحمد يكلمك بنفسه يظبط السعر والتفاصيل." : "If you like, I can take your name and number and Ahmed calls you to settle the price and details."]).then(function () {
      chips(
        [
          ["__yes", ar ? "أيوه سجّل بياناتي" : "Yes, take my details"],
          ["__no", ar ? "لأ، كمل معايا هنا" : "No, keep going here"],
        ],
        function (pick) {
          if (pick === "__yes") {
            S.step = "name";
            save();
            say([ar ? "اكتب اسمك الأول." : "Write your name first."]).then(function () { stepName(); if (input && input.focus) input.focus(); });
          } else {
            S.step = S.type ? "q" : "start";
            save();
            say([ar ? "تمام، كمل معايا — تحب تعرف إيه؟" : "Fine, let's keep going — what would you like to know?"]).then(function () { reshowChips(); });
          }
        }
      );
    });
  }

  function contactAnswer() {
    const ar = lang === "ar";
    return ar
      ? ["أحمد على واتساب: +20 114 772 9020 — وبيرد عادة في أقل من ٢٤ ساعة.", "تحب تسيبه اسمك ورقمك هنا وأنا أبلغه؟"]
      : ["Ahmed is on WhatsApp: +20 114 772 9020, usually replying within 24 hours.", "Want to leave your name and number here and I'll pass it on?"];
  }

  function payAnswer(text) {
    const ar = lang === "ar";
    const foreign = /باي بال|paypal|بايونير|payoneer|بره مصر|outside egypt|خارج مصر/i.test(text || "");
    if (foreign) return ar
      ? ["الطرق الأساسية: إنستاباي أو فودافون كاش أو تحويل بنكي، و٥٠٪ مقدم والباقي عند التسليم.", "لو حضرتك بره مصر، أحمد بيرتب الطريقة المناسبة معاك على واتساب قبل أي دفع — مش بندفع من هنا."]
      : ["The main methods are InstaPay, Vodafone Cash or bank transfer, with 50% up front and the rest on delivery.", "If you are outside Egypt, Ahmed arranges the suitable method with you on WhatsApp before any payment."];
    return kbLines("pay", replyLang(text));
  }

  function compareAnswer(text) {
    const ar = lang === "ar";
    const m = String(text).match(/(\d{3,5})/);
    const n = m ? parseInt(m[1], 10) : 0;
    const cheapest = 2500;
    if (!n) return cheaperAnswer();
    if (n < cheapest) return ar
      ? ["الرقم اللي قلته (" + n + " ج) أقل من أقل سعر منشور عند أحمد: اللاندنج تبدأ من 2,500 ج. لو العرض التاني أقل، الغالب إنه صفحة جاهزة أو من غير نسخة إنجليزي ولا دعم بعد التسليم.", "قولي العرض التاني بيشمل إيه بالظبط، وأنا أقولك الفرق — أو نبني لك عرض مكتوب بالسعر النهائي قبل أي دفع."]
      : ["The figure you mentioned (EGP " + n + ") is below Ahmed's lowest published price: a landing page starts at EGP 2,500. If the other quote is cheaper, it likely means a ready template, no English version and no support after handover.", "Tell me exactly what the other quote includes and I'll spell out the difference — or we put a written quote with the final price together before any payment."];
    return cheaperAnswer();
  }

  function startAnswer() {
    return offerLead();
  }

  function recapAnswer() {
    const ar = lang === "ar";
    const bits = [];
    if (S.type) bits.push(ar ? "نوع الشغل: " + typeLabel(S.type) : "Type: " + typeLabel(S.type));
    if ((S.facts || {}).budget) bits.push(ar ? "ميزانيتك: " + S.facts.budget + " ج" : "Budget: EGP " + S.facts.budget);
    if (S.answers && S.answers.length) bits.push(ar ? "اللي اتقال: " + S.answers.map(function (a) { return a.a; }).join(" · ") : "Noted: " + S.answers.map(function (a) { return a.a; }).join(" · "));
    if (!bits.length) return say(freshLines([ar ? "لسه محددناش حاجة — قولي شغلك إيه في سطر وأنا أبدأ من هناك." : "We haven't set anything yet — tell me your business in one line and I'll start there."])).then(function () { reshowChips(); });
    const p = S.type ? (PRICE[S.type] || PRICE.other) : null;
    const tail = p && !p.custom ? (ar ? "السعر يبدأ من " + p.from.toLocaleString("en-US") + " ج والمدة " + t().daysLabel(p.days[lang]) + "." : "From EGP " + p.from.toLocaleString("en-US") + ", about " + t().daysLabel(p.days[lang]) + ".") : "";
    return say([bits.join(" — ") + (tail ? " " + tail : "")]).then(function () {
      return say([ar ? "الخطوة اللي بعدها: أكتب لك عرض مكتوب بالسعر النهائي قبل أي دفع. نكمّل؟" : "Next: a written quote with the final price before any payment. Continue?"]);
    }).then(function () { reshowChips(); });
  }

  function expressAnswer() {
    const ar = lang === "ar";
    return ar
      ? ["أسرع من ٣–٥ أيام مش مضمون — الشغل بيتسلّم مظبوط مش مستعجل. لو عندك تاريخ محدد، قوله لأحمد وهو يقولك بصراحة ينفع ولا لأ قبل أي دفع.", "التاريخ اللي في دماغك إيه؟"]
      : ["Faster than 3–5 days isn't something I can promise — the work ships right, not rushed. If you have a fixed date, tell Ahmed and he'll say honestly whether it works before any payment.", "What date do you have in mind?"];
  }

  function priceObjection() {
    const ar = lang === "ar";
    return ar
      ? ["السعر بيتحدد بالحجم: لاندنج من 2,500 ج، متجر من 6,500 ج، نظام من 15,000 ج — والتعديلين الأولين مجانيين ومفيش أي مبلغ غير مكتوب في العرض.", "لو الميزانية أضيق، بنبدأ بأصغر نطاق بيوصّل النتيجة (صفحة أو متجر بسيط) ونزوّد بعدين. ميزانيتك كام؟"]
      : ["The price follows the scope: landing from EGP 2,500, store from 6,500, system from 15,000 — the first two revision rounds are free and nothing is charged outside the written quote.", "If the budget is tighter, we start with the smallest scope that delivers the result (a page or a simple store) and grow later. What's your budget?"];
  }

  function compactAnswer() {
    const ar = lang === "ar";
    return ar
      ? ["أحمد بيبني: صفحة لاندنج، متجر أونلاين، نظام إدارة، وصيانة موقع شغّال — بالعربي والإنجليزي وعلى الموبايل.", "أنهي واحدة أقرب لشغلك؟"]
      : ["Ahmed builds: landing pages, online stores, management systems, and maintenance for a live site — in Arabic and English, mobile first.", "Which one is closest to your work?"];
  }

  function contextAnswer() {
    const ar = lang === "ar";
    if ((S.facts || {}).budget) return say(freshOr(budgetAnswer(), leadAsk())).then(function () { reshowChips(); });
    if (S.type) {
      const p = PRICE[S.type] || PRICE.other;
      const line = p.custom ? priceLine() : priceLine() + " — " + t().daysLabel(p.days[lang]);
      const q = ar ? "الخطوة اللي بعدها: عرض مكتوب بالسعر النهائي قبل أي دفع. تحب نكمّل؟" : "Next step: a written quote with the final price before any payment. Shall we continue?";
      return say(freshLines([line, q])).then(function () { reshowChips(); });
    }
    return null;
  }

  function answerTopic(topic, thenTypes, hint) {
    let lines = freshLines(kbLines(topic, replyLang(hint)));
    if (!lines.length && topic === "works") {
      const h2 = hint || "";
      const g2 = S.type || (/متجر|ستور|store|shop/i.test(h2) ? "store" : /نظام|سيستم|حضانة|عيادة|system/i.test(h2) ? "system" : /صفحة|لاندنج|landing/i.test(h2) ? "landing" : "other");
      return say([lang === "ar" ? "دي اللينكات تاني — كل واحد بيفتح لوحده:" : "Here are the links again — each opens on its own:"]).then(function () {
        (WORKS[g2] || WORKS.other).slice(0, 2).forEach(card);
      });
    }
    if (!lines.length) {
      const ctx = contextAnswer();
      if (ctx) return ctx;
      return say(freshLines(compactAnswer())).then(function () { reshowChips(); });
    }
    return say(lines).then(function () {
      lines.forEach(markSaid);
      if (topic === "works") {
        const h = hint || "";
        const guess = S.type || (/متجر|ستور|store|shop/i.test(h) ? "store" : /نظام|سيستم|حضانة|عيادة|system/i.test(h) ? "system" : /صفحة|لاندنج|landing/i.test(h) ? "landing" : "other");
        (WORKS[guess] || WORKS.other).slice(0, 2).forEach(card);
      }
      if (thenTypes && !S.type) return offerTypes(t().typesPrompt);
      reshowChips();
    });
  }


  /* ===== حقائق الموقع: المصدر الوحيد المسموح للموديل ===== */
  const USD_RATE = 53.87; // تقريب ٢٧ ديسمبر ٢٠٢٦ (Xe/Wise)
  function usd(egp) { return Math.round(egp / USD_RATE / 5) * 5; }
  function factsBrief() {
    return "أحمد: لاندنج 2500ج(~$45)، متجر 6500ج(~$120)، نظام 15000ج(~$280)، صيانة 150ج/س(~$3). مدة 3-5 و5-7 يوم. دفع 50% مقدم والباقي عند التسليم، وبره مصر يتفق على واتساب +201147729020. مواقع ومتاجر وأنظمة عربي/إنجليزي. مش تخصصه: إعلانات/تصوير/هوية/تطبيقات. ممنوع أي رقم أو سعر غير ده.";
  }

  function onUserText(text) {
    bubble(escapeHtml(text), "user");
    remember("user", text);
    if (!S.hinted) {
      S.hinted = true;
      save();
      const h = document.getElementById("pa-hint");
      if (h) h.hidden = true;
    }
    const tl = replyLang(text);
    if (tl !== lang && /[A-Za-z]/.test(text)) { lang = tl; save(); }
    S.facts = extractFacts(text, S.facts || {});
    save();

    if (S.step === "name") return handleName(text);
    if (S.step === "phone") return handlePhone(text);
    if (S.step === "details") return handleDetails(text);

    return modelFirst(text);
  }

  function looksLikeName(t) {
    const s = String(t || "").trim();
    if (!s || s.length > 30) return false;
    if (/[0-9\u0660-\u0669؟?،,.:;!@#$%^&*()+=\/\\|<>~`"']/.test(s)) return false;
    const words = s.split(/\s+/).filter(Boolean);
    if (!words.length || words.length > 3) return false;
    if (!/^[\u0600-\u06FFa-zA-Z\s\-]+$/.test(s)) return false;
    if (/(ميزانية|ميزانيتي|دولار|ريال|درهم|يورو|جنيه|سعر|بكام|بكم|عايز|عاوز|محتاج|مش|ممكن|ينفع|ازاي|إزاي|ليه|امتى|إمتى|وقت|فلوس|اسعار|أسعار|شغل|موقع|متجر|نظام|صفحة|budget|price|cost|dollar|euro|riyal|how|what|need|want|website|store|system)/i.test(s)) return false;
    return true;
  }

  function handleName(text) {
    const ar = lang === "ar";
    if (looksLikeName(text)) {
      S.name = text.trim().slice(0, 40);
      S.step = "phone";
      save();
      return say([ar ? "تمام يا " + S.name + ". رقم الموبايل اللي أحمد يكلمك عليه؟" : "Thanks " + S.name + ". What mobile number should Ahmed call?"]).then(function () {
        stepPhone();
        if (input && input.focus) input.focus();
      });
    }
    return modelFirst(text).then(function () {
      if (lastAskedContact) return;
      return say(["__FORCE__" + (ar ? "ولو حابب أسجّل اسمك، اكتب الاسم بس (كلمة أو كلمتين)." : "If you want me to note it down, just write your name (one or two words).")]);
    });
  }

  function handlePhone(text) {
    const ar = lang === "ar";
    const digits = String(text).replace(/[^0-9+]/g, "");
    if (digits.replace(/\D/g, "").length >= 8 && digits.replace(/\D/g, "").length <= 15) {
      S.phone = digits.slice(0, 20);
      S.step = "details";
      save();
      return say([ar ? "سجّلته. تحب تقولي أي تفاصيل عن المشروع؟ (أو اضغط «اختصرها»)" : "Noted. Anything else about the project? (or press Skip)"]).then(function () { stepDetails(); });
    }
    return modelFirst(text).then(function () {
      if (lastAskedContact) return;
      return say(["__FORCE__" + (ar ? "ولو تحب أحمد يكلمك، اكتب رقم الموبايل بس زي 01xxxxxxxxx." : "If you'd like Ahmed to call, just write the mobile number like 01xxxxxxxxx.")]);
    });
  }

  function handleDetails(text) {
    S.details = String(text).slice(0, 400);
    S.step = "review";
    save();
    return runStep();
  }

  /* الموديل الأول: كل رسالة تروح للموديل بمعلومات الموقع؛ القواعد احتياطي لو فشل */
  let lastAskedContact = false;

  function modelFirst(text) {
    if (!llmEnabled()) return rulesAnswer(text);
    const think = typing();
    setStatus("think");
    const stop = function () {
      if (think && think.parentNode) think.remove();
      setStatus("on");
    };
    return askLLM(text).then(function (res) {
      stop();
      if (res && res.reply && !badReply(res.reply)) {
        let rtext = String(res.reply).replace(/تمام يا [^.؟!،\n]{1,40}[.؟!،]?\s*/g, "").trim();
        if (!rtext) rtext = lang === "ar" ? "تمام." : "Got it.";
        remember("assistant", rtext);
        const wantsContact = /اسمك|اسم حضرتك|رقمك|رقم الموبايل|your name|your number|phone number|mobile number/i.test(rtext);
        lastAskedContact = wantsContact;
        return say(sanitizeLinks(escapeHtml(rtext)), null, true).then(function () {
          suggestNext();
          if (wantsContact && S.step !== "name" && S.step !== "phone" && S.step !== "details") {
            S.step = "name";
            save();
            stepName();
            if (input && input.focus) input.focus();
          }
        });
      }
      return rulesAnswer(text);
    });
  }

  function rulesAnswer(text) {
    const hit = detectType(text);
    const intents = detectAll(text);

    if (S.step === "name") {
      S.name = text.slice(0, 60);
      S.step = "phone";
      save();
      return say([lang === "ar" ? "تمام يا " + S.name + ". رقم الموبايل اللي أحمد يكلمك عليه؟" : "Thanks " + S.name + ". What mobile number should Ahmed call?"]).then(function () {
        stepPhone();
        if (input && input.focus) input.focus();
      });
    }
    if (S.step === "phone") {
      const digits = text.replace(/[^0-9+]/g, "");
      if (digits.replace(/\D/g, "").length < 8) {
        return say([lang === "ar" ? "الرقم ناقص — اكتبه كامل زي 01xxxxxxxxx." : "That number looks short — write it in full, like 01xxxxxxxxx."]).then(function () { stepPhone(); });
      }
      S.phone = digits.slice(0, 20);
      S.step = "details";
      save();
      return say([lang === "ar" ? "سجّلته. تحب تقولي أي تفاصيل عن المشروع؟ (أو اضغط «اختصرها»)" : "Noted. Anything else about the project? (or press Skip)"]).then(function () { stepDetails(); });
    }
    if (S.step === "details") {
      S.details = text.slice(0, 400);
      S.step = "review";
      save();
      return runStep();
    }

    if (S.step === "done") {
      return say(lang === "ar" ? "تمام، أحمد هيوصله طلبك. لو عندك حاجة تانية اسألني." : "Got it. Ahmed has your request. Ask me anything else.");
    }

    const crispType = hit && hit.id !== "unsure" && !hit.weak;
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const tl = replyLang(text);
    if (tl !== lang && /[A-Za-z]/.test(text)) { lang = tl; save(); }
    const topics = detectTopics(text);

    // ٠أ) تواصل / دفع / ملخّص / بدء — إجابات ثابتة مضمونة
    if (/فين وصلنا|فين كنا|where were we|where did we|recap/i.test(text)) return recapAnswer();
    if (/أسرع من كده|أسرع من كدا|بسرعة|مستعجل|urgent|asap|faster|rush/i.test(text)) return say(freshOr(expressAnswer(), lang === "ar" ? "التسليم بيبدأ بعد الموافقة على العرض، وأقصر مدة ٣–٥ أيام للاندنج. لو عندك تاريخ محدد قوله لأحمد." : "Delivery starts after the quote is approved; the shortest is 3-5 days for a landing page. Tell Ahmed if you have a fixed date.")).then(function () { reshowChips(); });
    if (/باي بال|paypal|بايونير|payoneer/i.test(text)) return say(freshOr(payAnswer(text), leadAsk())).then(function () { reshowChips(); });
    if (topics.indexOf("contact") > -1) {
      const cl = freshLines(contactAnswer());
      if (cl.length) return say(cl).then(function () { reshowChips(); });
      return say([contactShort()]).then(function () { reshowChips(); });
    }
    if (/\d{3,5}\s*(ج|جنيه)?/.test(text) && /قال|عرض|أرخص|ارخص|quote|offered|cheaper|بس هو/i.test(text)) {
      return say(freshLines(compareAnswer(text))).then(function () { reshowChips(); });
    }
    if (/^(طيب |تمام |يلا |ok |okay )?(نبدأ|نبدا|نكمل|نكمّل|يلا بينا)|عايز أطلب|عاوز أطلب|عايز ابدأ|عاوز ابدأ|let'?s start|sign me up|i want to start/i.test(text)) {
      if (S.type || (S.facts || {}).budget) return startAnswer();
      return offerTypes(t().typesPrompt);
    }

    // ٠) سؤال عن قدرة أو حاجة برّه تخصصه → رد صريح الأول
    if (topics.indexOf("mobileApp") > -1) return answerTopic("mobileApp", false, text);
    if (topics.indexOf("cheaper") > -1) {
      const competitor = /عرض تاني|عرض تانى|هو قال|حد قال|another quote|someone|competitor/i.test(text);
      if (!competitor) return say(freshOr(priceObjection(), leadAsk())).then(function () { reshowChips(); });
      return say(freshOr(cheaperAnswer(), leadAsk())).then(function () { reshowChips(); });
    }
    if (topics.indexOf("installment") > -1) return say(freshOr(installmentAnswer(), lang === "ar" ? "الدفع ٥٠٪ مقدم والباقي عند التسليم، وممكن نقسم الباقي على مرتين بالاتفاق." : "Payment is 50% up front, the rest on delivery, and the balance can be split into two by agreement.")).then(function () { reshowChips(); });
    if (topics.indexOf("budget") > -1) return say(freshOr(budgetAnswer(), leadAsk())).then(function () { reshowChips(); });
    if (topics.indexOf("big") > -1) return answerTopic("big", false, text);
    if (topics.indexOf("cantDo") > -1) return answerTopic("cantDo", false, text);
    if (topics.indexOf("canDo") > -1) return answerTopic("canDo", false, text);

    // ١) نوع شغل واضح (+ سعر/مدة في نفس الجملة) → نبدأ فورًا
    if (crispType) {
      const switching = S.type && S.type !== hit.id;
      if (!S.type || switching || S.step === "confirm") {
        const extra = new Set();
        topics.forEach(function (x) {
          if (x === "prices") extra.add("price");
          if (x === "time") extra.add("time");
        });
        return startWithType(hit.id, extra, false);
      }
    }

    // ١ب) أسئلة قصيرة متعلقة بالسياق (ينفع؟ طيب أعمل إيه؟)
    if (wordCount <= 5 && /أعمل إيه|اعمل ايه|وبعدين|أعمل اية|what now|next step|so what/i.test(text)) {
      return offerLead();
    }
    if (wordCount <= 4 && /ينفع|ممكن/i.test(text)) {
      if ((S.facts || {}).budget) return say(freshOr(budgetAnswer(), leadAsk())).then(function () { reshowChips(); });
      if (S.type) {
        const pp = PRICE[S.type] || PRICE.other;
        const line = pp.custom ? priceLine() : priceLine() + " — " + t().daysLabel(pp.days[lang]);
        return say(freshLines([line, lang === "ar" ? "الخطوة اللي بعدها: عرض مكتوب بالسعر النهائي قبل أي دفع. تحب نكمّل؟" : "Next step: a written quote with the final price before any payment. Shall we continue?"])).then(function () { reshowChips(); });
      }
    }

    // ٢) موضوع واضح → معلومة الأول، وبعدها سؤال واحد
    const order = ["problem", "prices", "works", "why", "services", "cantDo", "canDo", "pay", "time", "contact", "who", "need", "thanks"];
    if (topics.indexOf("business") > -1 && order.filter(function (k) { return topics.indexOf(k) > -1; }).length === 0) {
      const bt = /حضانة|مدرسة|nursery|school/i.test(text) ? "system" : /عيادة|صيدلية|clinic|pharmacy/i.test(text) ? "system" : /مطعم|كافيه|restaurant|cafe/i.test(text) ? "landing" : /محل|متجر|shop|store/i.test(text) ? "landing" : null;
      if (bt && !S.type) { S.type = bt; S.step = "q"; S.answers = []; save(); }
      return say(freshLines(businessAnswer(text))).then(function () { reshowChips(); });
    }
    const firstTopic = order.filter(function (k) { return topics.indexOf(k) > -1; })[0];
    if (firstTopic === "business") {
      return say(freshLines(businessAnswer(text))).then(function () { reshowChips(); });
    }
    if (firstTopic === "pay") return say(freshOr(payAnswer(text), leadAsk())).then(function () { reshowChips(); });
    if (firstTopic) {
      return answerTopic(firstTopic, false, text);
    }

    // ٣) كلام حر → المساعد الذكي
    if (llmEnabled() && wordCount >= 3) {
      return llmFallback(text, S.step === "q" ? "q" : "start");
    }

    if (hit && hit.id === "unsure") return offerTypes(t().unsureLine);

    if (hit && hit.id !== "unsure") {
      const switching = S.type && S.type !== hit.id;
      if (!S.type || switching || S.step === "confirm") {
        return startWithType(hit.id, intents, hit.weak && S.step !== "q");
      }
    }

    if (intents.size) return replyIntents(intents);

    const st = S.step;
    if (st === "q") {
      const isQ = /[؟?]\s*$/.test(text.trim()) || /^(ليه|ليش|إزاي|ازاي|بكام|هل|ينفع|ممكن|فين|امتى|إمتى|أعمل|اعمل|هو)/.test(text.trim());
      if (isQ) {
        const c3 = contextAnswer();
        if (c3) return c3;
      }
      const qs = t().questions[S.type] || [];
      S.answers.push({ k: (qs[S.answers.length] || {}).key || "", a: text.slice(0, 80) });
      save();
      if (S.answers.length >= qs.length) {
        S.step = "show";
        save();
        return runStep();
      }
      return stepQuestion();
    }
    if (st === "start" || st === "q") return llmFallback(text, st);
    const c4 = contextAnswer();
    if (c4) return c4;
    if (st === "review") return say(t().reviewHint);
    if (S.type) return offerLead();
    if (st === "confirm") return confirmType(S.pending || "landing");
    return say(nextNudge());
  }

  function detect(text) {
    const set = detectAll(text);
    return set.size ? Array.from(set)[0] : null;
  }

  function replyIntents(set) {
    const lines = [];
    if (set.has("price")) lines.push.apply(lines, priceAnswers());
    if (set.has("time")) lines.push(daysAnswer());
    if (set.has("pay")) lines.push(t().payLine);
    if (set.has("rev")) lines.push(t().revLine);
    if (set.has("lang")) lines.push(t().langLine);
    if (set.has("support")) lines.push(t().supportLine);
    const rest = ["works", "wa", "who", "thanks", "hi"].filter((k) => set.has(k));
    if (lines.length) {
      return say(lines).then(() => {
        if (rest.length) return replyIntent(rest[0]);
        if (set.has("price") && !S.type) return offerTypes(t().typesPrompt);
        reshowChips();
      });
    }
    return replyIntent(rest[0] || "hi");
  }

  function replyIntent(kind) {
    const ar = lang === "ar";
    if (kind === "works") {
      return say(ar ? "دي أعمال حقيقية تقدر تفتحها وتجربها:" : "These are real projects you can open and try:").then(() => {
        (WORKS[S.type] || WORKS.other).slice(0, 2).forEach(card);
      });
    }
    if (kind === "wa") {
      const a = el("a", "pa-chip", ar ? "افتح واتساب" : "Open WhatsApp");
      a.href = waLink();
      a.target = "_blank";
      a.rel = "noopener";
      a.style.textDecoration = "none";
      chipsWrap.innerHTML = "";
      chipsWrap.appendChild(a);
      chipsWrap.hidden = false;
      msgs.appendChild(chipsWrap);
      return say(ar ? "ده رقم أحمد على واتساب: +20 114 772 9020" : "Ahmed's WhatsApp: +20 114 772 9020");
    }
    if (kind === "who") {
      return say(
        ar
          ? "أحمد حسن، مطوّر واجهات أمامية من الجيزة. بيبني صفحات لاندنج ومتاجر وأنظمة إدارة بالعربي والإنجليزي، وبيشتغل مع عملاء على مستقل وخمسات ونفذلي كمان."
          : "Ahmed Hassan, a front-end developer from Giza. He builds landing pages, stores and management systems in Arabic and English, and also works with clients on Mostaql, Khamsat and Nafezly."
      );
    }
    if (kind === "thanks") {
      return say(ar ? "العفو. لو عايز نكمّل، اختار نوع الشغل من تحت." : "Anytime. Pick the type of work below if you want to continue.").then(() => reshowChips());
    }
    if (kind === "hi") {
      return say(ar ? "أهلاً بيك، عايز نبني إيه؟" : "Hey, what would you like to build?").then(() => reshowChips());
    }
    return say(ar ? "تحب نبدأ؟ اختار من اللي تحت." : "Shall we start? Pick one below.");
  }

  /* ===== 10. إرسال الطلب ===== */
  function leadText() {
    const ar = lang === "ar";
    const rows = [
      (ar ? "الاسم: " : "Name: ") + S.name,
      (ar ? "الرقم: " : "Number: ") + S.phone,
      (ar ? "المطلوب: " : "Wanted: ") + typeLabel(S.type),
      (ar ? "التفاصيل: " : "Details: ") + S.answers.map((a) => a.a).join(" · "),
      S.details ? (ar ? "ملاحظات: " : "Notes: ") + S.details : "",
    ].filter(Boolean);
    return rows.join("\n");
  }

  function waLink() {
    const txt = (lang === "ar" ? "طلب من الموقع\n" : "Request from the website\n") + leadText();
    return "https://wa.me/" + CFG.wa + "?text=" + encodeURIComponent(txt);
  }

  async function submit() {
    if (busy || S.submitted) return;
    busy = true;
    clearChips();
    const ty = typing();
    const payload = {
      name: S.name,
      phone: S.phone,
      want: S.type,
      answers: S.answers.map((a) => a.k + ": " + a.a).join(" | "),
      details: S.details,
      lang: lang,
      page: location.pathname,
      source: "portfolio-chat",
      user_agent: (navigator.userAgent || "").slice(0, 180),
    };
    let ok = false;
    if (CFG.leads.url && CFG.leads.key && CFG.leads.table) {
      try {
        const res = await fetch(CFG.leads.url + "/rest/v1/" + CFG.leads.table, {
          method: "POST",
          headers: {
            apikey: CFG.leads.key,
            Authorization: "Bearer " + CFG.leads.key,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
      } catch (e) {
        ok = false;
      }
    }
    ty.remove();
    if (ok) {
      S.submitted = true;
      S.step = "done";
      save();
      busy = false;
      return stepDone();
    }
    // احتياطي: نخزّن الطلب عند العميل ونقول له يبعته واتساب (بصراحة، من غير ما نقول "تم")
    try {
      const q = JSON.parse(localStorage.getItem("pa_pending") || "[]");
      q.push({ at: new Date().toISOString(), ...payload });
      localStorage.setItem("pa_pending", JSON.stringify(q.slice(-20)));
    } catch (e) {}
    busy = false;
    await say(t().fail, 300);
    const a = el("a", "pa-chip", t().waBtn);
    a.href = waLink();
    a.target = "_blank";
    a.rel = "noopener";
    a.style.textDecoration = "none";
    const c = el("button", "pa-chip", t().copyBtn);
    c.type = "button";
    c.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(leadText());
        c.textContent = t().copied;
      } catch (e) {
        c.textContent = leadText();
      }
    });
    chipsWrap.innerHTML = "";
    chipsWrap.append(a, c);
    chipsWrap.hidden = false;
    msgs.appendChild(chipsWrap);
    scrollDown();
  }

  /* ===== 11. الفتح والقفل ===== */
  function restoreLog() {
    msgs.innerHTML = "";
    (S.log || []).forEach(function (e) {
      if (e.card) {
        cardNow.silent = true;
        cardNow(e.card);
        cardNow.silent = false;
      } else {
        bubble(e.html, e.who, true);
      }
    });
    scrollDown();
  }

  function newChat() {
    S = fresh();
    save();
    msgs.innerHTML = "";
    clearChips();
    runStep();
  }

  function resumeStep() {
    const st = S.step;
    if (st === "q") return reshowChips();
    if (st === "name") return stepName();
    if (st === "phone") return stepPhone();
    if (st === "details") return stepDetails();
    if (st === "review") {
      return chips(
        [
          ["send", t().send],
          ["edit", t().edit],
        ],
        function (id) {
          if (id === "send") submit();
          else {
            S.step = "name";
            S.name = "";
            S.phone = "";
            S.details = "";
            save();
            say(t().askName).then(function () {
              stepName();
              input.focus();
            });
          }
        }
      );
    }
    if (st === "done") {
      return chips([[t().restart, t().restart]], function () {
        newChat();
      });
    }
    return chips(t().types, function (id) {
      pickType(id);
    });
  }

  function openPanel(pref) {
    if (!panel.hidden) return;
    panel.hidden = false;
    panel.classList.add("pa-in");
    document.body.classList.add("pa-open");
    if (pref && pref.type && pref.type !== "other") {
      S.type = pref.type;
      S.answers = [];
      S.greeted = true;
      S.step = (t().questions[pref.type] || []).length ? "q" : "show";
      S.log = [];
      save();
      msgs.innerHTML = "";
      const hello = lang === "ar" ? "أهلاً، تمام، خليت اختيارك: " : "Hi, noted, you picked: ";
      bubble(escapeHtml(hello) + "<b>" + typeLabel(pref.type) + "</b>");
      runStep();
    } else if (pref && pref.type === "other") {
      S = fresh();
      S.greeted = true;
      S.step = "start";
      save();
      msgs.innerHTML = "";
      const hello =
        lang === "ar"
          ? "أهلاً، شفت شغل أحمد وحبيت حاجة شبهه. قولي عايز تبني إيه وأنا أوصلك للسعر."
          : "Hi, you liked one of Ahmed's projects. Tell me what you want to build and I'll get you to a price.";
      say(hello).then(() => {
        chips(t().types, (id) => pickType(id));
      });
    } else if (!msgs.childElementCount) {
      if (S.log && S.log.length) {
        restoreLog();
        resumeStep();
      } else {
        runStep();
      }
    }
    setTimeout(() => {
      if (!busy) input.focus();
    }, 60);
  }

  function toggle(force) {
    const show = force == null ? panel.hidden : force;
    if (show) openPanel();
    else {
      panel.hidden = true;
      document.body.classList.remove("pa-open");
      launch.focus();
    }
  }

  /* ===== 12. التشغيل ===== */
  function init() {
    if (!document.body) return;
    build();
    const params = new URLSearchParams(location.search);
    if (params.get("chat") === "1" || location.hash === "#chat") openPanel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.PortfolioAssistant = {
    open: function (pref) {
      openPanel(pref || {});
    },
    close: function () {
      if (panel) toggle(false);
    },
  };
})();
