/* ==========================================================================
   data.js — كل المحتوى المتغيّر في مكان واحد
   --------------------------------------------------------------------------
   • الروابط (link) الفارغة "" تظهر للزائر كحالة «قريباً» ولا تعمل كروابط وهمية.
     ضع الرابط الحقيقي بين علامتي الاقتباس فيتحول الزر تلقائياً إلى رابط يعمل.
   • الصور: الحقل image. يمكن استبداله بمسار محلي مثل "assets/images/training/excel.jpg".
   • إذا تعذّر تحميل أي صورة يظهر بديل مصمَّم تلقائياً (لا مساحات فارغة).
   ========================================================================== */
(function () {
  // مجموعة صور جديدة من Unsplash، موزعة على أقسام الأكاديمية والتدريبات.
  const imagePool = [
    "photo-1523240795612-9a054b0db644", "photo-1516321318423-f06f85e504b3", "photo-1522202176988-66273c2fd55f",
    "photo-1553877522-43269d4ea984", "photo-1516321497487-e288fb19713f", "photo-1552664730-d307ca884978",
    "photo-1521737711867-e3b97375f902", "photo-1498050108023-c5249f4df085", "photo-1519389950473-47ba0277781c",
    "photo-1509062522246-3755977927d7", "photo-1523580846011-d3a5bc25702b", "photo-1556761175-b413da4baf72",
    "photo-1516321318423-f06f85e504b3", "photo-1551836022-d5d88e9218df", "photo-1517245386807-bb43f82c33c4",
    "photo-1517486808906-6ca8b3f04846", "photo-1509062522246-3755977927d7", "photo-1531482615713-2afd69097998",
    "photo-1524178232363-1fb2b075b655", "photo-1513258496099-48168024dafe", "photo-1516321318423-f06f85e504b3",
    "photo-1556761175-b413da4baf72", "photo-1516321497487-e288fb19713f", "photo-1531482615713-2afd69097998",
    "photo-1521737711867-e3b97375f902", "photo-1552664730-d307ca884978", "photo-1498050108023-c5249f4df085",
    "photo-1519389950473-47ba0277781c", "photo-1516321318423-f06f85e504b3", "photo-1522202176988-66273c2fd55f",
    "photo-1553877522-43269d4ea984", "photo-1523240795612-9a054b0db644", "photo-1509062522246-3755977927d7",
    "photo-1517486808906-6ca8b3f04846", "photo-1551836022-d5d88e9218df", "photo-1517245386807-bb43f82c33c4",
    "photo-1516321497487-e288fb19713f", "photo-1556761175-b413da4baf72", "photo-1521737711867-e3b97375f902",
    "photo-1519389950473-47ba0277781c", "photo-1498050108023-c5249f4df085", "photo-1531482615713-2afd69097998",
    "photo-1522202176988-66273c2fd55f", "photo-1552664730-d307ca884978", "photo-1523240795612-9a054b0db644",
    "photo-1516321318423-f06f85e504b3", "photo-1509062522246-3755977927d7", "photo-1551836022-d5d88e9218df"
  ];
  let imageCursor = 0;
  const px = (id, w) => `https://images.unsplash.com/${imagePool[imageCursor++ % imagePool.length]}?auto=format&fit=crop&w=${w || 900}&q=82`;

  window.SITE_DATA = {
    /* الشعار: ضع الملف هنا فيظهر تلقائياً في الترويسة والواجهة والتذييل.
       إن لم يوجد الملف يبقى المكان فارغاً. */
    logo: "",

    /* ---------------- معلومات الإنجازات (كما في الموقع القديم) ---------------- */
    achievements: {
      date: "2025/12/15",
      beneficiaries: 2000000, // أكثر من 2 مليون مستفيد
      employed: 5500          // أكثر من 5500 شخص تم توظيفهم
    },

    /* ---------------- التواصل ---------------- */
    contact: {
      phone: "",        // مثال: "+90XXXXXXXXXX" — يظهر زر الاتصال عند تعبئته
      whatsapp: "",
      telegram: ""
    },

    /* ---------------- المنصات الرسمية للأكاديمية ---------------- */
    social: [
      { id: "whatsapp",  name: { ar: "واتساب",   en: "WhatsApp" },  link: "" },
      { id: "telegram",  name: { ar: "تيليجرام", en: "Telegram" },  link: "" },
      { id: "youtube",   name: { ar: "يوتيوب",   en: "YouTube" },   link: "" },
      { id: "facebook",  name: { ar: "فيسبوك",   en: "Facebook" },  link: "" },
      { id: "instagram", name: { ar: "إنستغرام", en: "Instagram" }, link: "" }
    ],

    /* ---------------- متابعة فرص العمل في سوريا وتركيا ---------------- */
    jobs: {
      image: px(5439157, 1400),
      channels: [
        { id: "facebook", name: { ar: "فيسبوك",   en: "Facebook" }, link: "" },
        { id: "telegram", name: { ar: "تيليجرام", en: "Telegram" }, link: "" },
        { id: "whatsapp", name: { ar: "واتساب",   en: "WhatsApp" }, link: "" }
      ]
    },

    /* ---------------- صور الواجهة والتعريف ---------------- */
    images: {
      heroMain: px(5530515, 1000),
      heroSecondary: px(8199167, 700),
      about: px(18999540, 1000),
      availFree: px(8586182, 1000),
      availPaid: px(8276193, 1000)
    },

    /* ---------------- الخدمات الأخرى ----------------
       link فارغ = زر الاستفسار ينقل الزائر إلى قسم التواصل. */
    services: [
      { id: "design",  name: { ar: "التصميم",          en: "Design" },            image: px(13451104, 800), link: "" },
      { id: "montage", name: { ar: "المونتاج",         en: "Video Editing" },     image: px(17147713, 800), link: "" },
      { id: "cv",      name: { ar: "تشكيل الـ CV",     en: "CV Writing" },        image: px(6077600, 800),  link: "" },
      { id: "hall",    name: { ar: "تأمين قاعة تدريبية", en: "Training Hall Booking" }, image: px(17154532, 800), link: "" }
    ],

    /* ---------------- تدريبات برسوم رمزية (17) — بترتيب الموقع القديم ---------------- */
    paid: [
      { id: "montage",    name: { ar: "دبلوم المونتاج",            en: "Video Editing Diploma" },       image: px(30229850, 500), link: "" },
      { id: "photoshop",  name: { ar: "دبلوم الفوتوشوب",           en: "Photoshop Diploma" },           image: px(7014931, 500),  link: "" },
      { id: "powerbi",    name: { ar: "POWER BI",                  en: "Power BI" },                    image: px(34804005, 500), link: "" },
      { id: "photo",      name: { ar: "دبلوم التصوير الفوتوغرافي", en: "Photography Diploma" },         image: px(14408918, 500), link: "" },
      { id: "alameen",    name: { ar: "دبلوم محاسبة الأمين",       en: "Al-Ameen Accounting Diploma" }, image: px(8296981, 500),  link: "" },
      { id: "icdl",       name: { ar: "ICDL",                      en: "ICDL" },                        image: px(4990471, 500),  link: "" },
      { id: "dataentry",  name: { ar: "إدخال البيانات",            en: "Data Entry" },                  image: px(5385526, 500),  link: "" },
      { id: "me",         name: { ar: "دبلوم المراقبة والتقييم",   en: "Monitoring & Evaluation Diploma" }, image: px(30535623, 500), link: "" },
      { id: "hr",         name: { ar: "إدارة الموارد البشرية",     en: "Human Resources Management" },  image: px(18848927, 500), link: "" },
      { id: "kobo",       name: { ar: "الكوبو",                    en: "KoBo" },                        image: px(3770179, 500),  link: "" },
      { id: "excel",      name: { ar: "الإكسل من الصفر للاحتراف",  en: "Excel from Scratch to Pro" },   image: px(34639577, 500), link: "" },
      { id: "logistics",  name: { ar: "الإدارة اللوجستية",         en: "Logistics Management" },        image: px(5156696, 500),  link: "" },
      { id: "ai",         name: { ar: "الذكاء الصناعي",            en: "Artificial Intelligence" },     image: px(17483849, 500), link: "" },
      { id: "english",    name: { ar: "ممارسة اللغة الإنجليزية",   en: "English Practice" },            image: px(6550408, 500),  link: "" },
      { id: "business",   name: { ar: "دبلوم إدارة الأعمال",       en: "Business Administration Diploma" }, image: px(6914063, 500), link: "" },
      { id: "voice",      name: { ar: "التعليق الصوتي",            en: "Voice-Over" },                  image: px(3783471, 500),  link: "" },
      { id: "pm",         name: { ar: "إدارة المشاريع",            en: "Project Management" },          image: px(6804077, 500),  link: "" }
    ],

    /* ---------------- تصنيفات التدريبات المجانية ---------------- */
    freeCategories: [
      { id: "health",     ar: "الصحة والتمريض",       en: "Health & Nursing" },
      { id: "nutrition",  ar: "التغذية",              en: "Nutrition" },
      { id: "protection", ar: "الحماية والدعم النفسي", en: "Protection & Psychosocial" },
      { id: "skills",     ar: "المهارات والإدارة",     en: "Skills & Management" }
    ],

    /* ---------------- تدريبات مجانية (20) — بترتيب الموقع القديم ---------------- */
    free: [
      { id: "nursing",     cat: "health",     name: { ar: "دبلوم التمريض والاسعافات الأولية", en: "Nursing & First Aid Diploma" }, image: px(7345465, 700),  link: "" },
      { id: "psychosocial",cat: "protection", name: { ar: "الدعم النفسي الاجتماعي",           en: "Psychosocial Support" },         image: px(29258671, 700), link: "" },
      { id: "community",   cat: "health",     name: { ar: "الصحة المجتمعية",                  en: "Community Health" },             image: px(33127693, 700), link: "" },
      { id: "childprot",   cat: "protection", name: { ar: "حماية الطفل",                      en: "Child Protection" },             image: px(28731612, 700), link: "" },
      { id: "infant",      cat: "nutrition",  name: { ar: "تغذية الرضع وصغار الأطفال",        en: "Infant & Young Child Feeding" }, image: px(7282318, 700),  link: "" },
      { id: "cmam",        cat: "nutrition",  name: { ar: "التدبير المجتمعي لسوء التغذية الحاد", en: "Community Management of Acute Malnutrition" }, image: px(3376787, 700), link: "" },
      { id: "pfa",         cat: "protection", name: { ar: "الاسعاف النفسي الأولي",            en: "Psychological First Aid" },      image: px(7176324, 700),  link: "" },
      { id: "gbv",         cat: "protection", name: { ar: "العنف القائم على النوع الاجتماعي", en: "Gender-Based Violence" },        image: px(10545012, 700), link: "" },
      { id: "datacollect", cat: "skills",     name: { ar: "جامع بيانات",                      en: "Data Collector" },               image: px(6097768, 700),  link: "" },
      { id: "awareness",   cat: "health",     name: { ar: "التوعية الصحية",                   en: "Health Awareness" },             image: px(23625648, 700), link: "" },
      { id: "ttt",         cat: "skills",     name: { ar: "إعداد المدربين",                   en: "Training of Trainers" },         image: px(8761330, 700),  link: "" },
      { id: "pharma",      cat: "health",     name: { ar: "مساعد صيدلاني",                    en: "Pharmacy Assistant" },           image: px(13119976, 700), link: "" },
      { id: "safety",      cat: "skills",     name: { ar: "الأمن والسلامة",                   en: "Safety & Security" },            image: px(34670925, 700), link: "" },
      { id: "casemgmt",    cat: "protection", name: { ar: "إدارة الحالة",                     en: "Case Management" },              image: px(9870141, 700),  link: "" },
      { id: "comm",        cat: "skills",     name: { ar: "مهارات التواصل",                   en: "Communication Skills" },         image: px(7964140, 700),  link: "" },
      { id: "cvfree",      cat: "skills",     name: { ar: "تشكيل السيرة الذاتية",             en: "Building Your CV" },             image: px(5989941, 700),  link: "" },
      { id: "infection",   cat: "health",     name: { ar: "ضبط العدوى",                       en: "Infection Control" },            image: px(3943906, 700),  link: "" },
      { id: "nutritionist",cat: "nutrition",  name: { ar: "إعداد أخصائي تغذية",               en: "Nutrition Specialist Preparation" }, image: px(5966430, 700), link: "" },
      { id: "ngo",         cat: "skills",     name: { ar: "إدارة المنظمات غير الربحية",       en: "Non-Profit Management" },        image: px(6995106, 700),  link: "" },
      { id: "lab",         cat: "health",     name: { ar: "قراءة التحاليل المخبرية",          en: "Reading Laboratory Tests" },     image: px(6629362, 700),  link: "" }
    ]
  };
})();
