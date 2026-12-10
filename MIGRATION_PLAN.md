# خطة ترحيل وهندسة منصة "نبضة" إلى React.js + Express.js (JavaScript ES6+ Only)
**Nabda Full-Stack Migration Plan & Architecture Checklist**

---

## 1. تحليل المشروع الحالي والنسخ القائمة (Existing Project Audit Summary)

### 1.1 النسخ الحالية
1. **النسخة الأساسية السابقة (`src/`)**:
   - مكتوبة بـ React 18 + TypeScript + TanStack Start / TanStack Router.
   - تحتوي على كافة المكونات المبدئية وأنماط التصميم (`.bl-*`).
   - تفتقر إلى خادم حقيقي وتعتمد على محاكاة الحالة في `src/lib/store.tsx`.
2. **النسخة الثابتة (`html-version/`)**:
   - مكتوبة بـ Vanilla JS + HTML5 + Bootstrap 5.3 RTL.
   - تحتوي على تدفق المستخدم الكامل (8 صفحات مستقلة).
   - تخزين محلي كامل عبر `localStorage`.

### 1.2 قائمة الوظائف المطلوب الحفاظ عليها ونقلها بنسبة 100%

#### أ. بوابة المرضى (Patient Portal):
- [ ] الصفحة الرئيسية (`Home`): البانر الترحيبي، تحذير الإسعاف (123)، والبحث السريع.
- [ ] البحث وتحديد الاحتياجات (`Search`): فلترة بالمنطقة، نوع السرير، والأجهزة (أكسجين / تنفس صناعي).
- [ ] نتائج البحث ومقارنة المستشفيات (`Results`): بطاقات المستشفيات، شارات التوافر الحية، والترتيب بالأقرب أو الأكثر وفرة.
- [ ] بروفايل المستشفى وتفاصيل الأسرة (`HospitalDetails`): جدول الأسرة الفعلي، تقييمات وتجارب المرضى، وإضافة تقييم جديد مع زر "مفيد".
- [ ] نموذج حجز سرير طبي (`Booking`): التحقق الصارم من الاسم والهاتف المصري والتحقق اللحظي من توفر السرير.
- [ ] متابعة الطلب والإيصال الرقمي (`RequestTracking`): عرض الكود المرجعي (`ref`)، قناع حماية الخصوصية للهاتف، ومحاكاة رسائل الـ SMS.
- [ ] نافذة حجوزاتي المنبثقة (`BookingsModal`): في النافبار للوصول لكل الحجوزات السابقة بنقرة واحدة.
- [ ] صفحة دليل الاستخدام (`HowItWorks`): الخطوات الإرشادية الأربع.

#### ب. لوحة تحكم المستشفى وإدارتها (Hospital Dashboard):
- [ ] إحصائيات فورية (KPIs): إجمالي الأسرة، المتاح، المشغول، المحجوز، الطلبات المعلقة، ومتوسط التقييم.
- [ ] إدارة طلبات الحجز: استقبال الطلبات فورياً، الموافقة الآلية وتخصيص السرير، أو الاعتذار.
- [ ] إدارة وتعديل مخزون الأسرة: إضافة سرير جديد، تعديل البيانات، وتغيير الحالة لحظياً.
- [ ] التنبيه ضد الحجز المزدوج (Zero Double-Booking).
- [ ] مؤشر حداثة البيانات (Stale Warning) للأسرة غير المحدثة.

---

## 2. الهيكلية المستهدفة للتطبيقين (New Dual-App Architecture)

```
minya-bed-finder/
│
├── frontend/                     # React.js (Vite + React Router DOM + JSX)
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── assets/images/
│       ├── components/
│       │   ├── common/           # Navbar, Footer, Badges, Modals, Stars
│       │   ├── hospital/         # HospitalCard, ReviewsSection, BedTable
│       │   └── forms/            # SearchForm, BookingForm, ReviewForm
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Search.jsx
│       │   ├── Results.jsx
│       │   ├── HospitalDetails.jsx
│       │   ├── Booking.jsx
│       │   ├── RequestTracking.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Login.jsx
│       │   └── HowItWorks.jsx
│       ├── context/              # AuthContext, NotificationContext
│       ├── services/             # api.js, socket.js, hospitalService.js, etc.
│       ├── utils/                # helpers.js, validators.js
│       ├── styles/styles.css     # Design tokens & Bootstrap RTL classes
│       ├── App.jsx
│       └── main.jsx
│
└── backend/                      # Node.js + Express.js (ES Modules, JS Only)
    ├── package.json
    ├── prisma/
    │   └── schema.prisma         # Prisma JavaScript Client config
    └── src/
        ├── config/               # db.js, jwt.js, env.js
        ├── controllers/          # auth, hospitals, beds, requests, reviews
        ├── middleware/           # auth, rbac, validation, errorHandler
        ├── routes/               # api endpoints
        ├── services/             # reservationLockService, smsService
        ├── sockets/              # socketManager.js (Real-time broadcast)
        ├── data/                 # seedData.js
        ├── app.js
        └── server.js
```

---

## 3. مراحل التنفيذ والتحقق (Phased Execution Plan)

- **المرحلة 1**: تحليل المشروع وإعداد هيكل المجلدات المنفصلة (`frontend` و `backend`).
- **المرحلة 2**: بناء واجهة الـ Frontend بـ React 18 + JavaScript JSX + Vite + React Router DOM بالكامل.
- **المرحلة 3**: بناء خادم Backend بـ Express.js يدعم كافة العمليات (CRUD) مع نظام منع الحجز المزدوج.
- **المرحلة 4**: إعداد قاعدة البيانات وتوصيف مخطط Prisma (JavaScript config) وبذور البيانات المبدئية (Seed data).
- **المرحلة 5**: نظام المصادقة والصلاحيات (JWT + bcrypt + RBAC).
- **المرحلة 6**: ربط الاتصال اللحظي بـ Socket.IO لبث التغييرات بين لوحة التحكم وواجهة المرضى.
- **المرحلة 7**: الاختبار الشامل، والتحقق من عدم وجود أي خطأ في البناء (Build) والتشغيل.
- **المرحلة 8**: إعداد دليل التشغيل والتوثيق النهائي للمسابقة.
