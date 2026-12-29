(function () {
  var WHATSAPP = '201229962603';

  var rooms = [
  {
    "id": "double",
    "photo": "photos/room-1.jpg",
    "ar": {
      "name": "غرفة مزدوجة",
      "meta": "سريرين فرديين · حتى فردين",
      "price": 1300
    },
    "en": {
      "name": "Double room",
      "meta": "Two single beds · up to 2 guests",
      "price": 1300
    }
  },
  {
    "id": "triple",
    "photo": "photos/room-2.jpg",
    "ar": {
      "name": "غرفة ثلاثية",
      "meta": "سرير فردي ومزدوج · حتى 3 أفراد",
      "price": 1700
    },
    "en": {
      "name": "Triple room",
      "meta": "One single and one double · up to 3 guests",
      "price": 1700
    }
  },
  {
    "id": "family",
    "photo": "photos/room-3.jpg",
    "ar": {
      "name": "غرفة عائلية بإطلالة نيلية",
      "meta": "تراس وبلكونة على النيل",
      "price": 2100
    },
    "en": {
      "name": "Family room with Nile view",
      "meta": "Terrace and balcony over the Nile",
      "price": 2100
    }
  }
];

  var dict = {
    ar: {
      "heroCta": "احجز غرفتك",
      "roomsTitle": "الغرف والأسعار",
      "bookTitle": "احجز غرفتك",
      "checkIn": "تاريخ الوصول",
      "checkOut": "تاريخ المغادرة",
      "guests": "عدد الأفراد",
      "room": "الغرفة",
      "waCta": "احجز على واتساب",
      "waHint": "هيفتح واتساب برسالة فيها التواريخ وعدد الأفراد والغرفة، وتبعتّها للمكان.",
      "warnTitle": "الأسعار تقديرية للعرض",
      "warnBody": "الأرقام دي مش أسعار المكان الرسمية. الأسعار النهائية والتوافر بيتأكدوا مع الاستقبال على واتساب قبل أي دفع.",
      "photoNote": "صور توضيحية للنموذج — مش صور المكان الفعلية.",
      "whyTitle": "ليه تحجز من هنا",
      "why1": "تختار الغرفة والتواريخ وتشوف السعر التقديري في نفس الصفحة.",
      "why2": "الطلب يوصل على واتساب الاستقبال مباشرة، من غير عمولة ولا وسيط.",
      "why3": "تأكيد التوافر والسعر النهائي يوصلك في نفس المحادثة.",
      "factsTitle": "نبذة سريعة",
      "mapLink": "افتح المكان على خرائط جوجل",
      "currency": "ج.م / ليلة",
      "summaryEmpty": "اختار تاريخ الوصول والمغادرة والسعر التقديري يظهر هنا.",
      "htmlLang": "ar",
      "dir": "rtl",
      "langBtn": "English",
      "kicker": "جزيرة أسوان، أسوان",
      "heroLine": "بيت ضيافة على النيل: غرف بإطلالة، مطعم بلدي، وشط خاص على الجزيرة.",
      "intro": "بيت ضيافة عائلي على جزيرة في أسوان، بإطلالة على النيل وشط خاص. اختار الغرفة والتواريخ، شوف السعر التقديري، وابعت طلب الحجز للاستقبال على واتساب قبل ما توصل.",
      "galleryTitle": "المكان",
      "placeText": "بيت الضيافة على جزيرة في أسوان على النيل مباشرة، 16 كم من مطار أسوان، وقريب من المعابد والأسواق النوبية.",
      "footer": "صفحة عرض مبدئية (نموذج) لموقع حجز مباشر — البيانات الأساسية من الصفحة العامة للمكان، والصور توضيحية. الحجز الفعلي بيتم على واتساب.",
      "nights": "ليالي",
      "guestWord": "أفراد",
      facts: [
        {
                "label": "المكان",
                "value": "جزيرة أسوان، على النيل"
        },
        {
                "label": "المميزات",
                "value": "شط خاص ومطعم بلدي"
        },
        {
                "label": "الفطار",
                "value": "كونتيننتال ونباتي وحلال"
        },
        {
                "label": "المطار",
                "value": "توصيل من مطار أسوان (بمقابل)"
        },
        {
                "label": "التقييم",
                "value": "9.7 من 285 تقييم على بوكينج"
        }
],
      summary: function (n, roomName, total) {
        return n + ' ليالي × ' + roomName + ' = ' + total + ' ج.م تقديري';
      },
    },
    en: {
      "heroCta": "Book your room",
      "roomsTitle": "Rooms and rates",
      "bookTitle": "Book your room",
      "checkIn": "Check-in",
      "checkOut": "Check-out",
      "guests": "Guests",
      "room": "Room",
      "waCta": "Book on WhatsApp",
      "waHint": "Opens WhatsApp with your dates, guest count and room ready to send.",
      "warnTitle": "Rates are indicative",
      "warnBody": "These are demo rates, not the property’s official prices. Final price and availability are confirmed by reception on WhatsApp before any payment.",
      "photoNote": "Sample images for this demo, not the property’s own photos.",
      "whyTitle": "Why book here",
      "why1": "Pick a room and dates and see the estimated price on the same page.",
      "why2": "The request goes straight to reception on WhatsApp, with no commission and no middleman.",
      "why3": "Availability and the final price come back in the same chat.",
      "factsTitle": "At a glance",
      "mapLink": "Open the place on Google Maps",
      "currency": "EGP / night",
      "summaryEmpty": "Pick your dates and the estimated total appears here.",
      "htmlLang": "en",
      "dir": "ltr",
      "langBtn": "العربية",
      "kicker": "Aswan Island, Aswan",
      "heroLine": "A guest house on the Nile: rooms with a view, a traditional restaurant, and a private beach on the island.",
      "intro": "A family-run guest house on an island in Aswan, with Nile views and a private beach. Pick your room and dates, see the estimated price, and send the booking request to reception on WhatsApp before you arrive.",
      "galleryTitle": "The place",
      "placeText": "The guest house sits right on the Nile on an Aswan island, 16 km from Aswan airport and close to the temples and Nubian markets.",
      "footer": "A preliminary demo page for a direct-booking site. Core facts come from the property’s public listing; photos are illustrative. The actual booking happens on WhatsApp.",
      "nights": "nights",
      "guestWord": "guests",
      facts: [
        {
                "label": "Where",
                "value": "Aswan Island, on the Nile"
        },
        {
                "label": "Highlights",
                "value": "Private beach and traditional restaurant"
        },
        {
                "label": "Breakfast",
                "value": "Continental, vegetarian and halal"
        },
        {
                "label": "Airport",
                "value": "Aswan airport transfer (paid)"
        },
        {
                "label": "Rating",
                "value": "9.7 from 285 Booking.com reviews"
        }
],
      summary: function (n, roomName, total) {
        return n + ' nights × ' + roomName + ' = ' + total + ' EGP estimated';
      },
    }
  };

  var lang = 'ar';

  var el = {
    langBtn: document.getElementById('langBtn'),
    roomsList: document.getElementById('roomsList'),
    checkIn: document.getElementById('checkIn'),
    checkOut: document.getElementById('checkOut'),
    guests: document.getElementById('guests'),
    room: document.getElementById('room'),
    summary: document.getElementById('summary'),
    waBtn: document.getElementById('waBtn')
  };

  function isoPlus(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function nightsBetween(from, to) {
    if (!from || !to) return 0;
    var a = new Date(from + 'T12:00:00');
    var b = new Date(to + 'T12:00:00');
    var diff = Math.round((b - a) / 86400000);
    return diff > 0 ? diff : 0;
  }

  function money(n) {
    return n.toLocaleString('en-US');
  }

  function currentRoom() {
    var id = el.room.value;
    for (var i = 0; i < rooms.length; i++) if (rooms[i].id === id) return rooms[i];
    return rooms[0];
  }

  function renderRooms() {
    var t = dict[lang];
    el.roomsList.innerHTML = '';
    rooms.forEach(function (r) {
      var card = document.createElement('article');
      card.className = 'room';
      var img = document.createElement('img');
      img.src = r.photo;
      img.alt = r[lang].name;
      img.loading = 'lazy';
      var body = document.createElement('div');
      body.className = 'room-body';
      var name = document.createElement('h3');
      name.className = 'room-name';
      name.textContent = r[lang].name;
      var meta = document.createElement('p');
      meta.className = 'room-meta';
      meta.textContent = r[lang].meta;
      var price = document.createElement('p');
      price.className = 'room-price';
      price.innerHTML = money(r[lang].price) + ' <small>' + t.currency + '</small>';
      body.appendChild(name);
      body.appendChild(meta);
      body.appendChild(price);
      card.appendChild(img);
      card.appendChild(body);
      el.roomsList.appendChild(card);
    });
  }

  function renderRoomOptions() {
    var current = el.room.value || rooms[0].id;
    el.room.innerHTML = '';
    rooms.forEach(function (r) {
      var o = document.createElement('option');
      o.value = r.id;
      o.textContent = r[lang].name;
      el.room.appendChild(o);
    });
    el.room.value = current;
  }

  function applyLang(next) {
    lang = next;
    var t = dict[lang];
    document.documentElement.lang = t.htmlLang;
    document.documentElement.dir = t.dir;
    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      var key = node.getAttribute('data-i18n');
      if (t[key]) node.textContent = t[key];
    });
    el.langBtn.textContent = t.langBtn;
    renderRooms();
    renderRoomOptions();
    updateSummary();
  }

  function buildMessage() {
    var t = dict[lang];
    var room = currentRoom();
    var n = nightsBetween(el.checkIn.value, el.checkOut.value);
    var total = n * room[lang].price;
    var lines = lang === 'ar'
      ? [
          'مرحبًا، عايز أحجز في Kafana Guest House.',
          'الوصول: ' + el.checkIn.value,
          'المغادرة: ' + el.checkOut.value,
          'عدد الليالي: ' + n,
          'عدد الأفراد: ' + el.guests.value,
          'الغرفة: ' + room.ar.name,
          total > 0 ? 'السعر التقديري من صفحة الحجز: ' + total + ' جنيه' : ''
        ]
      : [
          'Hello, I would like to book at Kafana Guest House.',
          'Check-in: ' + el.checkIn.value,
          'Check-out: ' + el.checkOut.value,
          'Nights: ' + n,
          'Guests: ' + el.guests.value,
          'Room: ' + room.en.name,
          total > 0 ? 'Estimated total from the booking page: ' + total + ' EGP' : ''
        ];
    return lines.filter(Boolean).join('\n');
  }

  function updateSummary() {
    var t = dict[lang];
    var room = currentRoom();
    var n = nightsBetween(el.checkIn.value, el.checkOut.value);
    if (n > 0) {
      el.summary.textContent = t.summary(n, room[lang].name, money(n * room[lang].price));
    } else {
      el.summary.textContent = t.summaryEmpty;
    }
    el.waBtn.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(buildMessage());
  }

  // init
  el.checkIn.value = isoPlus(1);
  el.checkOut.value = isoPlus(4);
  for (var g = 1; g <= 6; g++) {
    var o = document.createElement('option');
    o.value = String(g);
    o.textContent = String(g);
    el.guests.appendChild(o);
  }
  el.guests.value = '2';

  el.langBtn.addEventListener('click', function () {
    applyLang(lang === 'ar' ? 'en' : 'ar');
  });
  [el.checkIn, el.checkOut, el.guests, el.room].forEach(function (node) {
    node.addEventListener('change', updateSummary);
    node.addEventListener('input', updateSummary);
  });


  // ---- lightbox ----
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbList = [];
  var lbIndex = 0;

  function lbShow(i) {
    if (!lbList.length) return;
    lbIndex = (i + lbList.length) % lbList.length;
    var img = lbList[lbIndex];
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function lbHide() {
    lb.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
  }

  document.addEventListener('click', function (e) {
    var img = e.target && e.target.closest ? e.target.closest('.gallery img, .room img') : null;
    if (!img) return;
    lbList = Array.prototype.slice.call(document.querySelectorAll('.gallery img, .room img'));
    lbShow(lbList.indexOf(img));
  });
  lbClose.addEventListener('click', lbHide);
  lbPrev.addEventListener('click', function () { lbShow(lbIndex - 1); });
  lbNext.addEventListener('click', function () { lbShow(lbIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lbHide(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbHide();
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
  });
  var touchX = null;
  lb.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) lbShow(dx > 0 ? lbIndex - 1 : lbIndex + 1);
    touchX = null;
  });

  applyLang('ar');
})();
