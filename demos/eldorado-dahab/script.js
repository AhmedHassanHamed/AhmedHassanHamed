(function () {
  var WHATSAPP = '201003286495';

  var rooms = [
    {
      id: 'standard',
      photo: 'photos/room-standard.jpg',
      ar: { name: 'غرفة مزدوجة / توأم', meta: '12 م² · حتى فردين', price: 1400 },
      en: { name: 'Double or twin room', meta: '12 m² · up to 2 guests', price: 1400 }
    },
    {
      id: 'sea',
      photo: 'photos/room-sea.jpg',
      ar: { name: 'غرفة بإطلالة على البحر', meta: '12 م² · حتى 3 أفراد', price: 1750 },
      en: { name: 'Sea-view room', meta: '12 m² · up to 3 guests', price: 1750 }
    },
    {
      id: 'apartment',
      photo: 'photos/room-apartment.jpg',
      ar: { name: 'شقة بإطلالة على الجنينة', meta: 'شقة · مناسبة للعائلات', price: 2400 },
      en: { name: 'Apartment with garden view', meta: 'Apartment · family friendly', price: 2400 }
    }
  ];

  var dict = {
    ar: {
      htmlLang: 'ar', dir: 'rtl', langBtn: 'English',
      kicker: 'دهب، جنوب سيناء',
      heroLine: 'لودج على البحر: غرف بسيطة ومريحة، مطعم وبار على الشط، وشعاب على بعد خطوات.',
      heroCta: 'احجز غرفتك',
      intro: 'من هنا تقدر تحجز غرفتك قبل ما توصل، وتأكيد الحجز يوصلك على واتساب. اختار التواريخ والغرفة، وشوف السعر التقديري، وابعت الطلب للاستقبال في نفس اللحظة.',
      galleryTitle: 'اللودج',
      photoNote: 'صور توضيحية للنموذج — مش صور اللودج الفعلية.',
      roomsTitle: 'الغرف والأسعار',
      bookTitle: 'احجز غرفتك',
      checkIn: 'تاريخ الوصول', checkOut: 'تاريخ المغادرة', guests: 'عدد الأفراد', room: 'الغرفة',
      waCta: 'احجز على واتساب',
      waHint: 'هيفتح واتساب برسالة فيها التواريخ وعدد الأفراد والغرفة، وتبعتّها للودج.',
      warnTitle: 'الأسعار تقديرية للعرض',
      warnBody: 'الأرقام دي مش أسعار اللودج الرسمية. الأسعار النهائية والتوافر بيتأكدوا مع الاستقبال على واتساب قبل أي دفع.',
      whyTitle: 'ليه تحجز من هنا',
      why1: 'تختار الغرفة والتواريخ وتشوف السعر التقديري في نفس الصفحة.',
      why2: 'الطلب يوصل على واتساب الاستقبال مباشرة، من غير عمولة ولا وسيط.',
      why3: 'تأكيد التوافر والسعر النهائي يوصلك في نفس المحادثة.',
      factsTitle: 'نبذة سريعة',
      f1k: 'المكان', f1v: 'دهب، على البحر',
      f2k: 'المطعم', f2v: 'مطعم وبار على الشط',
      f3k: 'الأنشطة', f3v: 'غطس وسنوركل وويند سيرف',
      f4k: 'المطار', f4v: 'توصيل من مطار شرم عند الطلب',
      f5k: 'التقييم', f5v: '4.2 من 792 تقييم على جوجل',
      placeText: 'اللودج في دهب على الشط، قريب من مراكز الغطس ومنطقة الجاردن.',
      mapLink: 'افتح المكان على خرائط جوجل',
      footer: 'صفحة عرض مبدئية (نموذج) لموقع حجز مباشر — البيانات الأساسية من الصفحة العامة للمكان، والصور توضيحية. الحجز الفعلي بيتم على واتساب.',
      currency: 'ج.م / ليلة',
      summaryEmpty: 'اختار تاريخ الوصول والمغادرة والسعر التقديري يظهر هنا.',
      summary: function (n, roomName, total) {
        return n + ' ليالي × ' + roomName + ' = ' + total + ' ج.م تقديري';
      },
      nights: 'ليالي', guestWord: 'أفراد'
    },
    en: {
      htmlLang: 'en', dir: 'ltr', langBtn: 'العربية',
      kicker: 'Dahab, South Sinai',
      heroLine: 'A beach lodge: simple, comfortable rooms, a restaurant and bar on the sand, and reef a few steps away.',
      heroCta: 'Book your room',
      intro: 'Book your room before you arrive and get the confirmation on WhatsApp. Pick your dates and room, see the estimated price, and send the request to reception right away.',
      galleryTitle: 'The lodge',
      photoNote: 'Sample images for this demo, not the lodge’s own photos.',
      roomsTitle: 'Rooms and rates',
      bookTitle: 'Book your room',
      checkIn: 'Check-in', checkOut: 'Check-out', guests: 'Guests', room: 'Room',
      waCta: 'Book on WhatsApp',
      waHint: 'Opens WhatsApp with your dates, guest count and room ready to send.',
      warnTitle: 'Rates are indicative',
      warnBody: 'These are demo rates, not the lodge’s official prices. Final price and availability are confirmed by reception on WhatsApp before any payment.',
      whyTitle: 'Why book here',
      why1: 'Pick a room and dates and see the estimated price on the same page.',
      why2: 'The request goes straight to reception on WhatsApp, with no commission and no middleman.',
      why3: 'Availability and the final price come back in the same chat.',
      factsTitle: 'At a glance',
      f1k: 'Where', f1v: 'Dahab, on the beach',
      f2k: 'Restaurant', f2v: 'Beach restaurant and bar',
      f3k: 'Activities', f3v: 'Diving, snorkelling, windsurfing',
      f4k: 'Airport', f4v: 'Sharm transfer on request',
      f5k: 'Rating', f5v: '4.2 from 792 Google reviews',
      placeText: 'The lodge sits on the beach in Dahab, close to the dive centres and the Eel Garden area.',
      mapLink: 'Open the place on Google Maps',
      footer: 'A preliminary demo page for a direct-booking site. Core facts come from the property’s public listing; photos are illustrative. The actual booking happens on WhatsApp.',
      currency: 'EGP / night',
      summaryEmpty: 'Pick your dates and the estimated total appears here.',
      summary: function (n, roomName, total) {
        return n + ' nights × ' + roomName + ' = ' + total + ' EGP estimated';
      },
      nights: 'nights', guestWord: 'guests'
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
          'مرحبًا، عايز أحجز في Eldorado Lodge.',
          'الوصول: ' + el.checkIn.value,
          'المغادرة: ' + el.checkOut.value,
          'عدد الليالي: ' + n,
          'عدد الأفراد: ' + el.guests.value,
          'الغرفة: ' + room.ar.name,
          total > 0 ? 'السعر التقديري من صفحة الحجز: ' + total + ' جنيه' : ''
        ]
      : [
          'Hello, I would like to book at Eldorado Lodge.',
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

  applyLang('ar');
})();
