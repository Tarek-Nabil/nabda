// Nabda Constants & Seed Data (JavaScript Only)
import h1 from "../assets/images/h1.jpg";
import h2 from "../assets/images/h2.jpg";
import h3 from "../assets/images/h3.jpg";
import heroImg from "../assets/images/hero.jpg";
import nabdaLogo from "../assets/images/nabda-logo.png";

export const IMAGES = {
  h1,
  h2,
  h3,
  hero: heroImg,
  logo: nabdaLogo,
};

export const AREAS = [
  "مدينة المنيا",
  "المنيا الجديدة",
  "ملوي",
  "سمالوط",
  "بني مزار",
  "أبو قرقاص",
];

export const BED_TYPES = [
  { id: "icu", label: "عناية مركزة", icon: "bi-heart-pulse" },
  { id: "incubator", label: "سرير حضانة", icon: "bi-shield-check" },
  { id: "emergency", label: "سرير طوارئ", icon: "bi-lightning-charge" },
  { id: "ward", label: "سرير إقامة عادي", icon: "bi-hospital" },
  { id: "isolation", label: "سرير عزل", icon: "bi-shield-plus" },
];

export const UNKNOWN_BED_TYPE = {
  id: "unknown",
  label: "لا أعرف نوع السرير",
  subLabel: "تقييم المستشفى للحالة",
  icon: "bi-question-circle",
};

export const EQUIPMENT_OPTIONS = [
  { key: "oxygen", code: "o", label: "أكسجين", fullLabel: "توصيلة أكسجين مركزي", icon: "bi-wind" },
  { key: "ventilator", code: "v", label: "جهاز تنفس صناعي", fullLabel: "جهاز تنفس صناعي", icon: "bi-lungs" },
  { key: "monitor", code: "m", label: "جهاز مراقبة (مونيتور)", fullLabel: "جهاز مراقبة حيوية (مونيتور)", icon: "bi-activity" },
  { key: "infusionPump", code: "p", label: "مضخة محاليل", fullLabel: "مضخة محاليل وأدوية", icon: "bi-droplet-half" },
  { key: "suction", code: "s", label: "جهاز تشفيط", fullLabel: "جهاز تشفيط طبي", icon: "bi-droplet" },
  { key: "defibrillator", code: "d", label: "جهاز صدمات قلبية", fullLabel: "جهاز صدمات قلبية (DC)", icon: "bi-heart-pulse" },
  { key: "dialysis", code: "k", label: "غسيل كلوي سريري", fullLabel: "وحدة غسيل كلوي بالرعاية", icon: "bi-capsule" },
  { key: "phototherapy", code: "l", label: "علاج ضوئي (حضانة)", fullLabel: "جهاز علاج ضوئي للصفراء", icon: "bi-brightness-high" },
];

export const BED_STATUS_LABEL = {
  available: "متاح",
  cleaning: "قيد التنظيف",
  reserved: "محجوز",
  occupied: "مشغول",
  maintenance: "تحت الصيانة",
};

export const REQUEST_STATUS_LABEL = {
  pending: "قيد المراجعة",
  approved: "تمت الموافقة وتخصيص السرير",
  arrived: "وصل المريض للمستشفى",
  admitted: "تم التسكين بالسرير",
  rejected: "تم الاعتذار",
  cancelled: "ملغي",
};

export const BED_FRESHNESS_LABEL = {
  fresh: "تحديث لحظي مؤكد",
  stale: "بيانات قديمة تتطلب تأكيد",
  unverified: "بيانات غير مؤكدة",
};

export const DEFAULT_FILTERS = {
  area: "all",
  type: "icu",
  oxygen: false,
  ventilator: false,
  monitor: false,
  infusionPump: false,
  suction: false,
  defibrillator: false,
  dialysis: false,
  phototherapy: false,
  sort: "near",
};

export const INITIAL_HOSPITALS = [
  {
    id: "minya-intl",
    name: "مستشفى المنيا الدولي",
    area: "مدينة المنيا",
    image: h2,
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
    image: h1,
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
    image: h3,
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
    image: h1,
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
    image: h2,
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
    image: h3,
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
    image: h2,
    phone: "0862312389",
    verified: false,
    minutesAgo: 90,
    stale: false,
    description: "طوارئ وإقامة مجهزة بأحدث الأسرة الطبية.",
  },
];

const SPECS = {
  "minya-intl": [["icu", 3, 2, "ovmpsdk"], ["emergency", 4, 1, "omsd"], ["ward", 4, 3, "op"], ["incubator", 2, 1, "ompl"], ["isolation", 1, 1, "ovms"]],
  "salama": [["icu", 1, 3, "ovmpsd"], ["emergency", 2, 2, "oms"], ["ward", 2, 2, "p"], ["incubator", 3, 1, "oml"]],
  "dar-shifa": [["icu", 2, 2, "omps"], ["emergency", 3, 1, "oms"], ["ward", 3, 1, ""], ["isolation", 0, 2, "oms"]],
  "safwa": [["icu", 0, 4, "ovmpsd"], ["emergency", 2, 2, "oms"], ["ward", 5, 2, "op"], ["incubator", 1, 1, "ompl"]],
  "misr-mahaba": [["icu", 2, 1, "omps"], ["emergency", 2, 1, "os"], ["ward", 1, 3, ""]],
  "omar": [["icu", 4, 2, "ovmpsdk"], ["incubator", 2, 1, "oml"], ["isolation", 2, 0, "ovmsd"]],
  "abu-saud": [["emergency", 2, 2, "oms"], ["ward", 0, 4, "o"]],
};

const PREFIX = { icu: "ICU", incubator: "INC", emergency: "EMG", ward: "W", isolation: "ISO" };
const BUSY = ["occupied", "cleaning", "occupied", "reserved"];

export function seedBeds() {
  const beds = [];
  for (const [hid, specs] of Object.entries(SPECS)) {
    for (const [type, avail, busy, eq] of specs) {
      for (let i = 0; i < avail + busy; i++) {
        const number = `${PREFIX[type]}-${String(i + 1).padStart(2, "0")}`;
        const eqFlags = {};
        for (const item of EQUIPMENT_OPTIONS) {
          eqFlags[item.key] = eq.includes(item.code);
        }
        beds.push({
          id: `${hid}:${number}`,
          hospitalId: hid,
          number,
          type,
          ...eqFlags,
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
    {
      id: "rev-2",
      hospitalId: "minya-intl",
      targetType: "bed",
      bedNumber: "ICU-01",
      bedType: "icu",
      authorName: "د. طارق محمود",
      relation: "مرافق مريض",
      rating: 5,
      cleanlinessRating: 5,
      equipmentRating: 5,
      staffRating: 4,
      comment: "سرير العناية ICU-01 مجهز بأحدث شاشات المراقبة وجهاز التنفس الصناعي يعمل بدقة ممتازة.",
      createdAt: "2026-10-21T09:15:00.000Z",
      likes: 4,
    },
    {
      id: "rev-4",
      hospitalId: "salama",
      targetType: "hospital",
      authorName: "خالد عبد الرحيم",
      relation: "ابن مريض",
      rating: 4,
      cleanlinessRating: 4,
      equipmentRating: 5,
      staffRating: 4,
      comment: "مستشفى هادئ والاهتمام الطبي ملحوظ، الإجراءات سريعة ولم يكن هناك تأخير في الدخول.",
      createdAt: "2026-10-23T11:00:00.000Z",
      likes: 3,
    },
    {
      id: "rev-8",
      hospitalId: "safwa",
      targetType: "hospital",
      authorName: "عمر فاروق",
      relation: "مرافق مريض",
      rating: 5,
      cleanlinessRating: 5,
      equipmentRating: 4,
      staffRating: 5,
      comment: "أفضل خيار طبي في ملوي، نظافة ممتازة وحرص شديد على سلامة المريض.",
      createdAt: "2026-10-22T08:30:00.000Z",
      likes: 5,
    },
    {
      id: "rev-10",
      hospitalId: "omar",
      targetType: "hospital",
      authorName: "ياسر نصر",
      relation: "ابن مريض",
      rating: 5,
      cleanlinessRating: 5,
      equipmentRating: 5,
      staffRating: 5,
      comment: "المستشفى مجهز بأحدث الإمكانيات في المنيا، طاقم طبي على أعلى مستوى وعناية مركزة متقدمة جداً.",
      createdAt: "2026-10-23T15:00:00.000Z",
      likes: 9,
    },
  ];
}
