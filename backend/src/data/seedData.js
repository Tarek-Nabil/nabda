// Nabda Backend Seed Data & Static Reference (JavaScript ES Modules)

export const AREAS = [
  "مدينة المنيا",
  "المنيا الجديدة",
  "ملوي",
  "سمالوط",
  "بني مزار",
  "أبو قرقاص",
];

export const BED_TYPES = [
  { id: "icu", code: "ICU", label: "عناية مركزة", icon: "bi-heart-pulse" },
  { id: "incubator", code: "INC", label: "سرير حضانة", icon: "bi-shield-check" },
  { id: "emergency", code: "EMG", label: "سرير طوارئ", icon: "bi-lightning-charge" },
  { id: "ward", code: "W", label: "سرير إقامة عادي", icon: "bi-hospital" },
  { id: "isolation", code: "ISO", label: "سرير عزل", icon: "bi-shield-plus" },
];

export const INITIAL_HOSPITALS = [
  {
    id: "minya-intl",
    name: "مستشفى المنيا الدولي",
    area: "مدينة المنيا",
    phone: "0862345678",
    verified: false,
    minutesAgo: 12,
    stale: false,
    description: "نحن نؤمن بأن رعايتك الصحية هي أولويتنا، ونلتزم بتقديم أفضل الخدمات الطبية بأعلى معايير الجودة والأمان في المنيا.",
  },
  {
    id: "salama",
    name: "مستشفى السلامة بالمنيا",
    area: "مدينة المنيا",
    phone: "0862341122",
    verified: false,
    minutesAgo: 35,
    stale: false,
    description: "رعاية صحية متكاملة على مدار الساعة بأحدث الأجهزة الطبية.",
  },
  {
    id: "dar-shifa",
    name: "مستشفى دار الشفاء بالمنيا",
    area: "مدينة المنيا",
    phone: "0862334455",
    verified: false,
    minutesAgo: 240,
    stale: true,
    description: "صرح طبي متكامل لخدمة أهالي المنيا بكفاءة وأمانة.",
  },
  {
    id: "safwa",
    name: "مستشفى الصفوة بملوي",
    area: "ملوي",
    phone: "0868612345",
    verified: false,
    minutesAgo: 20,
    stale: false,
    description: "الوجهة الطبية الرائدة في مركز ملوي والقرى المجاورة.",
  },
  {
    id: "misr-mahaba",
    name: "مستشفى مصر المحبة ببني مزار",
    area: "بني مزار",
    phone: "0867912345",
    verified: false,
    minutesAgo: 50,
    stale: false,
    description: "خدمات طبية شاملة ورعاية إنسانية متميزة في شمال المنيا.",
  },
  {
    id: "omar",
    name: "مستشفى عمر بن الخطاب التخصصي بالمنيا",
    area: "مدينة المنيا",
    phone: "0862378901",
    verified: false,
    minutesAgo: 8,
    stale: false,
    description: "عناية مركزة فائقة وتجهيزات تنفس صناعي بأعلى دقة.",
  },
  {
    id: "abu-saud",
    name: "مستشفى أبو السعود بالمنيا",
    area: "مدينة المنيا",
    phone: "0862312389",
    verified: false,
    minutesAgo: 90,
    stale: false,
    description: "طوارئ وإقامة مجهزة بأحدث الأسرة الطبية.",
  },
];

const SPECS = {
  "minya-intl": [["icu", 3, 2, "ov"], ["emergency", 4, 1, "o"], ["ward", 4, 3, "o"], ["incubator", 2, 1, "o"], ["isolation", 1, 1, "o"]],
  "salama": [["icu", 1, 3, "ov"], ["emergency", 2, 2, "o"], ["ward", 2, 2, ""], ["incubator", 3, 1, "o"]],
  "dar-shifa": [["icu", 2, 2, "o"], ["emergency", 3, 1, "o"], ["ward", 3, 1, ""], ["isolation", 0, 2, "o"]],
  "safwa": [["icu", 0, 4, "ov"], ["emergency", 2, 2, "o"], ["ward", 5, 2, "o"], ["incubator", 1, 1, "o"]],
  "misr-mahaba": [["icu", 2, 1, "o"], ["emergency", 2, 1, "o"], ["ward", 1, 3, ""]],
  "omar": [["icu", 4, 2, "ov"], ["incubator", 2, 1, "o"], ["isolation", 2, 0, "ov"]],
  "abu-saud": [["emergency", 2, 2, "o"], ["ward", 0, 4, "o"]],
};

const PREFIX = { icu: "ICU", incubator: "INC", emergency: "EMG", ward: "W", isolation: "ISO" };
const BUSY = ["occupied", "cleaning", "occupied", "reserved"];

export function seedBeds() {
  const beds = [];
  for (const [hid, specs] of Object.entries(SPECS)) {
    for (const [type, avail, busy, eq] of specs) {
      for (let i = 0; i < avail + busy; i++) {
        const number = `${PREFIX[type]}-${String(i + 1).padStart(2, "0")}`;
        beds.push({
          id: `${hid}:${number}`,
          hospitalId: hid,
          number,
          type,
          oxygen: eq.includes("o"),
          ventilator: eq.includes("v"),
          status: i < avail ? "available" : BUSY[(i - avail) % BUSY.length],
          updatedAt: new Date().toISOString(),
        });
      }
    }
  }
  return beds;
}

export function seedReviews() {
  return [
    {
      id: "rev-intl-1",
      hospitalId: "minya-intl",
      targetType: "hospital",
      authorName: "أحمد محمد",
      relation: "مريض سابق",
      rating: 5,
      cleanlinessRating: 5,
      equipmentRating: 5,
      staffRating: 5,
      comment: "تجربة ممتازة في التعامل، الأطباء محترفين جداً والمستشفى نظيف ومنظم. أنصح به بشدة.",
      createdAt: "2026-10-10T14:30:00.000Z",
      timeAgoText: "منذ أسبوعين",
      likes: 12,
      gender: "male",
    },
    {
      id: "rev-intl-2",
      hospitalId: "minya-intl",
      targetType: "hospital",
      authorName: "سارة علي",
      relation: "مرافقة مريض",
      rating: 5,
      cleanlinessRating: 5,
      equipmentRating: 4,
      staffRating: 5,
      comment: "خدمة جيدة جداً وطاقم التمريض متعاون ومحترف في التعامل مع المرضى.",
      createdAt: "2026-09-24T12:00:00.000Z",
      timeAgoText: "منذ شهر",
      likes: 8,
      gender: "female",
    },
    {
      id: "rev-intl-3",
      hospitalId: "minya-intl",
      targetType: "hospital",
      authorName: "محمد عبد الله",
      relation: "مريض سابق",
      rating: 4,
      cleanlinessRating: 4,
      equipmentRating: 4,
      staffRating: 4,
      comment: "المستشفى جيد بشكل عام، لكن يوجد تأخير بسيط في بعض الإجراءات الإدارية.",
      createdAt: "2026-08-24T15:00:00.000Z",
      timeAgoText: "منذ شهرين",
      likes: 5,
      gender: "male",
    },
  ];
}
