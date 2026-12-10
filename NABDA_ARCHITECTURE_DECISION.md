# وثيقة القرارات المعمارية الهندسية واستراتيجية الترقية — منصة نبضة (Nabda)
**Technical Architecture Assessment & Production Upgrade Strategy**  
**PSED16 – Port Said Engineering Student Day | Track: Software Engineering & Healthcare Technology**

---

## 1. الملخص التنفيذي (Executive Summary)

تم إعداد هذا التقييم المعماري بواسطة استشاري هندسة برمجيات وإدارة منتجات، بهدف تحويل منصة **نبضة (Nabda)** من مجرد نموذج أولي وظيفي (**Functional Prototype / MVP**) إلى منصة إنتاجية حقيقية جاهزة للتشغيل الميداني التجريبي (**Production-Ready Pilot**) في محافظة المنيا، ومؤهلة للمنافسة بقوة في فعاليات **يوم هندسة بورسعيد السادس عشر (PSED16)**.

### المشكلة الحيوية (The Core Problem)
يواجه القطاع الصحي في محافظات الصعيد (وعلى رأسها المنيا) تحدياً مصيرياً يتمثل في **غياب الرؤية اللحظية لمخزون الأسرة المجهزة** (خاصة العناية المركزة والحضانات وأسرة الطوارئ المدعومة بأجهزة تنفس صناعي). يتسبب هذا الغياب في إهدار "الساعة الذهبية" (The Golden Hour) للمريض في اتصالات هاتفية غير مجدية أو تنقل عشوائي بسيارات الإسعاف بين المستشفيات.

### خلاصة التوصية المعمارية (Architectural Verdict)
1. **الواجهة الأمامية (Frontend)**: التوصية القاطعة هي **اعتماد وتطوير نسخة React/TypeScript الحالية في `src/` كـ SPA (Single Page Application)**، والاستفادة من البنية الصارمة لـ TypeScript وتكامل `@tanstack/react-query` مع استبعاد التعقيدات غير الضرورية لـ SSR/TanStack Start في هذه المرحلة. استخدام نسخة `html-version/` كنسخة عرض احتياطية بدون إنترنت (Offline Demo) في جناح المعرض.
2. **الواجهة الخلفية (Backend)**: بناء خدمة خلفية مستقلة ومعيارية باستخدام **Node.js (TypeScript) + Express.js / Fastify** متصلة بقاعدة بيانات علائقية **PostgreSQL**، مع خدمة أحداث لحظية ثنائية الاتجاه عبر **Socket.IO WebSockets**.
3. **منع الحجز المزدوج (Zero Double-Booking)**: تطبيق صرامة الحركات المالية (ACID Transactions) مع القفل المتشائم بالسجلات (`SELECT ... FOR UPDATE`) وحجز السرير مؤقتاً عبر آلية المهلة الزمنية الذاتية الانتهاء (**TTL Reservation Hold: 90 Minutes**).
4. **نطاق المنتج (Product Scope)**: إطلاق نموذج تشغيلي تجريبي (Pilot) يربط 6 مستشفيات خاصة ورئيسية بمدينة المنيا، مع نظام صلاحيات متعدد الأدوار (RBAC)، ومحرك إشعارات SMS هجين، وتجنب "الذكاء الاصطناعي الشكلي" والتركيز فقط على خوارزميات التنبؤ بتفريغ الأسرة والتوجيه الطبي الدقيق.

---

## 2. مقارنة النسخ الحالية في المشروع (Existing Versions Comparison)

يتضمن مستودع المشروع حالياً نسختين مختلفتين تماماً في المعمارية وفلسفة البناء:

```
┌─────────────────────────────────────────────────────────────┐
│                 المقارنة الهيكلية للمشروع                   │
├──────────────────────────────┬──────────────────────────────┤
│      نسخة React / TS         │     نسخة HTML / Vanilla JS   │
│         (src/)               │       (html-version/)        │
├──────────────────────────────┼──────────────────────────────┤
│ • React 18 + TypeScript      │ • Vanilla JS (ES6) + HTML5   │
│ • TanStack Router & Start    │ • Multi-page MPA             │
│ • Component-Driven           │ • Manual DOM Scripting       │
│ • Strict Type Safety         │ • Dynamic Runtime Typing     │
│ • Context API (Store)        │ • Global Object (NabdaStore) │
│ • CSS Modules / styles.css   │ • styles.css + Bootstrap RTL │
│ • Target: Production Scalable│ • Target: Offline Exhibition │
└──────────────────────────────┴──────────────────────────────┘
```

### 2.1 مصفوفة التقييم التقني المقارن

| معيار التقييم | نسخة `src/` (React + TypeScript) | نسخة `html-version/` (Vanilla JS) | التحليل الهندسي المعمق |
| :--- | :--- | :--- | :--- |
| **جودة الكود (Code Quality)** | **ممتازة (A)**: كود منظم، فصل واضح للـ Components، واجهات بيانات صارمة (`type Bed`, `type Hospital`). | **متوسطة (C+)**: دوال إجرائية ممزوجة بتوليد HTML كنصوص (`innerHTML += ...`)، غياب التحقق من الأنواع. | الـ TypeScript في `src/` يمنع 80% من أخطاء الـ Runtime (مثل `undefined` أو تضارب مسميات الحقول). |
| **المعمارية (Architecture)** | **Declarative Component-Based**: فصل منطق الحالة في `store.tsx` ومنطق الأعمال في `logic.ts`. | **Procedural Imperative**: تكرار كود بناء العناصر عبر المتصفح وتعديل يدوي للـ DOM. | معمارية React تضمن استقرار تدفق البيانات الأحادي (Unidirectional Data Flow). |
| **إعادة الاستخدام (Reusability)** | **عالية جداً**: مكونات مستقلة مثل `HospitalCard`, `ReviewsSection`, `StatusBadge`, `RatingChip`. | **منخفضة**: تكرار بناء الهيكل في كل ملف HTML مع حقن النافبار والفوتر فقط عبر JS. | أي تعديل في تصميم الكارت في `src/` ينعكس على كل الصفحات تلقائياً، بينما يتطلب تعديلات متفرقة في Vanilla. |
| **قابلية الصيانة (Maintainability)** | **عالية**: سهولة عمل Refactoring واكتشاف الأخطاء لحظياً في محرر الأكواد. | **معقدة عند التوسع**: صعوبة تتبع الأخطاء في النصوص المدمجة داخل الـ String Templates. | إضافة شاشات جديدة في React تستغرق ثلث الوقت المطلوب في Vanilla JS. |
| **إدارة الحالة (State Management)** | **مهيأة للتكامل**: Context API جاهز للاستبدال بـ TanStack Query مع الـ Caching و Optimistic Updates. | **محلية هشة**: كائن عام `NabdaStore` يعتمد حصرياً على `localStorage`. | React تسمح بربط الحالات اللحظية (WebSockets) وتحديث جزئي سلس للشاشات. |
| **الاعتماديات (Dependencies)** | **ثقيلة**: تتطلب Node.js, Vite, Rollup/Rolldown, حزم `@tanstack/*` المتعددة. | **معدومة (Zero Build)**: تعمل مباشرة بالضغط المزدوج على أي متصفح دون سيرفر أو إنترنت. | نقطة القوة الوحيدة لنسخة Vanilla هي استقلاليتها التامة أثناء العرض في المعرض. |
| **القابلية للتوسع الإنتاجي (Scalability)** | **مهيأة بنسبة 95%** للانتقال للإنتاج السحابي. | **غير قابلة للتوسع** كنظام رعاية صحية متعدد المستشفيات والوظائف. | منصات الرعاية الصحية المعقدة لا يمكن إدارتها بـ DOM Scripting يدوي. |

---

## 3. التوصية المعمارية للواجهة الأمامية (Frontend Recommendation)

### 3.1 تقييم الخيارات المطروحة

- **الخيار (A): الاستمرار بنسخة HTML/CSS/Vanilla JS**
  - *المزايا*: بساطة وسرعة، لا تحتاج تثبيت بيئات تشغيل.
  - *العيوب*: استحالة إدارة الاتصالات اللحظية المتزامنة، غياب الأمان، صعوبة إدارة الـ Tokens وحالات الـ Auth المعقدة، كود هش وغير احترافي في مسابقة هندسية كـ PSED.
  - *الحكم*: **مرفوض للمنتج النهائي — يُعتمد فقط كـ Demo Standby للحالات الطارئة**.
- **الخيار (B): الاستمرار بالنسخة الحالية `src/` (TanStack Start + React 18)**
  - *المزايا*: الكود مكتوب بالفعل ومصمم باحترافية، أنواع TypeScript متكاملة، ونظام التوجيه يعمل بكفاءة.
  - *العيوب*: إطار `TanStack Start` ما زال في مراحل تجريبية سريعة التغير، ويضيف تعقيد SSR غير مبرر لمنصة تفاعلية تحتاج WebSockets خفيفة.
  - *الحكم*: **موصى به بنسبة 80% مع تبسيط الاستضافة**.
- **الخيار (C): إعادة كتابة HTML prototype داخل React من الصفر**
  - *الحكم*: **إهدار تام للوقت ومخالف لأبسط قواعد إدارة المشاريع**؛ لأن نسخة `src/` تضم بالفعل كافة مكونات المشروع الأصلية وأكثر منها دقة.
- **الخيار (D - التوصية الذهبية المعتمدة): تحويل `src/` إلى Vite React SPA قياسي عالي الأداء**
  - *المزايا*:
    - الاستفادة من 100% من كود المكونات والـ Styles الموجودة حالياً في `src/`.
    - استخدام **Vite + React 18 + TanStack Router (Client-only mode) + TanStack Query**.
    - نشر فوري على أي CDN (Cloudflare Pages / Vercel / Netlify) دون الحاجة لخوادم SSR مكلفة ومعقدة.
    - توافق مثالي مع اتصالات WebSockets الثنائية وتخزين الـ JWT الآمن.

---

## 4. معمارية الواجهة الخلفية والخدمات (Backend Architecture)

```mermaid
flowchart TD
    subgraph Clients["بوابات المستخدمين (Frontend Layer)"]
        P["بوابة المريض (Mobile Web SPA)"]
        H["لوحة تحكم المستشفى (Staff Dashboard)"]
        A["لوحة التحكم الإدارية المركزية (Admin Portal)"]
    end

    subgraph Gateway["بوابة العبور والأمان (API Gateway & Security)"]
        Nginx["Reverse Proxy / Nginx"]
        RL["Rate Limiter & WAF"]
        AuthMid["JWT Auth & RBAC Middleware"]
    end

    subgraph AppServer["خادم التطبيقات (Node.js & Express)"]
        API["RESTful API Services"]
        WS["Real-Time Engine (Socket.IO)"]
        Queue["Background Job Worker (BullMQ)"]
    end

    subgraph DataLayer["طبقة التخزين والذاكرة (Persistence & Cache)"]
        PG[("PostgreSQL 16 (Primary DB)")]
        Redis[("Redis (Pub/Sub & Cache & Locks)")]
    end

    subgraph External["خدمات الطرف الثالث (External Integrations)"]
        SMS["بوابة الرسائل (Twilio / Local SMS Gateway)"]
        Maps["خدمة الخرائط والمسافات (OSRM / Mapbox)"]
    end

    Clients --> Nginx
    Nginx --> RL --> AuthMid
    AuthMid --> API
    AuthMid --> WS
    API --> PG
    API --> Redis
    WS --> Redis
    API --> Queue
    Queue --> SMS
    API --> Maps
```

### 4.1 المكدس التقني الموصى به (Recommended Tech Stack)
- **Runtime & Language**: **Node.js LTS (v20+)** مع **TypeScript** لضمان تطابق عقود البيانات (Type Sharing / DTOs) بين الـ Frontend والـ Backend.
- **Framework**: **Express.js** مع بنية Clean Architecture / Modular Monolith (سهلة الفهم والتحكيم في PSED)، أو **Fastify** لأداء فائق السرعة.
- **قاعدة البيانات**: **PostgreSQL 16** مع محرك البحث الجغرافي **PostGIS** لحساب المسافات الدقيقة بين المرضى والمستشفيات.
- **ORM / Query Builder**: **Prisma ORM** أو **Drizzle ORM**؛ لتوفير Type-Safe Database Queries وهجرات دقيقة (Migrations).
- **محرك اللحظية (Real-Time)**: **Socket.IO** مدعوم بـ **Redis Pub/Sub Adapter**؛ لنقل تحديثات الأسرة والطلبات فورياً بين المتصفحات.
- **إدارة المهام الخلفية (Queues)**: **BullMQ + Redis**؛ لمعالجة إرسال الرسائل النصية والمهام المجدولة (مثل فحص مهلة الحجز المنتهية) دون تعطيل طلبات الـ HTTP.

### 4.2 فصل المسؤوليات بين البوابات والخدمات (Separation of Concerns)

| الكيان / الخدمة | المسؤوليات والصلاحيات البرمجية |
| :--- | :--- |
| **بوابة المريض (Patient Portal)** | - واجهة عامة مفتوحة للبحث بدون حساب لحالات الطوارئ.<br>- فلترة الأسرة المتاحة والمقارنة.<br>- تقديم طلب حجز سرير (بيانات أساسية + رقم هاتف مصري).<br>- متابعة حالة الطلب عبر الرقم المرجعي (`ref`).<br>- إضافة تقييم لتجربة الإقامة بعد إتمام الخدمة. |
| **لوحة تحكم المستشفى (Hospital Dashboard)** | - وصول مقيد عبر مصادقة (Staff Authentication).<br>- استقبال إشعارات صوتية ومرئية فورية بالطلبات الجديدة عبر WebSockets.<br>- قبول أو الاعتذار عن الطلبات مع تخصيص آلي للسرير.<br>- تحديث حالة الأسرة الفردية (متاح، تنظيف، محجوز، مشغول) بضغطة واحدة.<br>- عرض مؤشرات الأداء اللحظية (KPIs) لنسب الإشغال. |
| **لوحة الإدارة المركزية (Platform Admin)** | - تدقيق واعتماد حسابات المستشفيات الجديدة قبل تفعيلها على المنصة.<br>- مراقبة سلاسل الإمداد ومؤشرات العجز في أسرة العناية على مستوى المحافظة.<br>- فحص سجلات التدقيق الجنائي (Audit Logs) لمنع التلاعب بحالات الأسرة.<br>- إدارة المعايير الطبية والمناطق الجغرافية. |
| **خدمة الـ API المركزية (Backend API)** | - إدارة المصادقة وإصدار الـ Access & Refresh Tokens.<br>- تنفيذ قواعد الأعمال الحيوية (Business Logic).<br>- تطبيق قيود الحركات المتزامنة (ACID Transactions) لمنع الحجز المزدوج.<br>- تطهير المدخلات والتحقق من صحة أرقام الهواتف. |
| **خدمة اللحظية (Real-Time Service)** | - قنوات خاصة للمستشفيات (`room:hospital_{id}`) لإرسال الطلبات الجديدة فورياً.<br>- قنوات عامة (`room:public_feed`) لبث انخفاض أو زيادة الأسرة المتاحة دون إظهار بيانات المرضى.<br>- الحفاظ على تزامن مؤشرات الإشغال عبر المتصفحات المختلفة. |

---

## 5. تصميم قاعدة البيانات العلائقية (Relational Database Design)

تم تصميم المخطط العلائقي بالاعتماد على محرك **PostgreSQL** لضمان التكاملية المرجعية (Referential Integrity) وحماية البيانات الحيوية:

```mermaid
erDiagram
    AREAS ||--o{ HOSPITALS : contains
    HOSPITALS ||--o{ HOSPITAL_USERS : employs
    HOSPITALS ||--o{ BEDS : operates
    HOSPITALS ||--o{ BED_REQUESTS : receives
    HOSPITALS ||--o{ REVIEWS : evaluated_by
    HOSPITALS ||--o{ AUDIT_LOGS : records
    BED_TYPES ||--o{ BEDS : classifies
    BEDS ||--o{ BED_EQUIPMENT : equipped_with
    BED_EQUIPMENT }o--|| EQUIPMENT : includes
    BEDS ||--o{ BED_REQUESTS : assigned_to
    BED_REQUESTS ||--o{ NOTIFICATIONS : triggers

    HOSPITALS {
        uuid id PK
        string name
        uuid area_id FK
        string address
        decimal latitude
        decimal longitude
        string phone
        boolean verified
        timestamp last_availability_update
        boolean is_active
    }

    BEDS {
        uuid id PK
        uuid hospital_id FK
        string bed_number
        uuid bed_type_id FK
        enum status
        int version
        timestamp updated_at
    }

    BED_REQUESTS {
        uuid id PK
        string reference_code UK
        uuid hospital_id FK
        uuid bed_type_id FK
        uuid allocated_bed_id FK
        string patient_name
        string contact_phone
        enum status
        timestamp expires_at
        timestamp created_at
    }
```

### 5.1 تعريف الجداول والحقول والقيود (DDL Schema Specifications)

#### 1. جدول المناطق (`areas`)
- `id` (UUID, PK, default `gen_random_uuid()`)
- `name_ar` (VARCHAR(100), NOT NULL, UNIQUE) — مثل: "مدينة المنيا"، "ملوي"
- `created_at` (TIMESTAMPTZ, default `NOW()`)

#### 2. جدول المستشفيات (`hospitals`)
- `id` (UUID, PK)
- `name` (VARCHAR(200), NOT NULL)
- `area_id` (UUID, FK -> `areas.id`, ON DELETE RESTRICT)
- `address` (TEXT, NULL)
- `location` (GEOMETRY(Point, 4326), NULL) — إحداثيات GPS الدقيقة لتمكين البحث بالأقرب فعلياً
- `phone` (VARCHAR(20), NOT NULL)
- `verified` (BOOLEAN, default `FALSE`) — لا تظهر للعامة إلا بعد اعتماد الإدارة
- `last_availability_update` (TIMESTAMPTZ, default `NOW()`)
- `created_at` (TIMESTAMPTZ, default `NOW()`)

#### 3. جدول مستخدمي المستشفيات والإدارة (`hospital_users`)
- `id` (UUID, PK)
- `hospital_id` (UUID, FK -> `hospitals.id`, ON DELETE CASCADE, NULLable للمشرف العام)
- `full_name` (VARCHAR(150), NOT NULL)
- `email` (VARCHAR(255), UNIQUE, NOT NULL)
- `password_hash` (VARCHAR(255), NOT NULL) — تشفير عبر Argon2id أو bcrypt
- `role` (ENUM: `SUPERADMIN`, `HOSPITAL_ADMIN`, `HOSPITAL_STAFF`)
- `is_active` (BOOLEAN, default `TRUE`)
- `created_at` (TIMESTAMPTZ, default `NOW()`)

#### 4. جداول توصيف الأسرة والتجهيزات (`bed_types`, `equipment`, `bed_equipment`)
- `bed_types`: `id` (UUID, PK), `code` (VARCHAR(20), UNIQUE — e.g. `ICU`, `INC`, `EMG`, `WARD`), `name_ar` (VARCHAR(100)), `icon` (VARCHAR(50))
- `equipment`: `id` (UUID, PK), `code` (VARCHAR(50), UNIQUE — e.g. `OXYGEN`, `VENTILATOR`, `DIALYSIS`), `name_ar` (VARCHAR(100))
- `bed_equipment`: `bed_id` (UUID, FK -> `beds.id`, ON DELETE CASCADE), `equipment_id` (UUID, FK -> `equipment.id`, ON DELETE CASCADE), PRIMARY KEY (`bed_id`, `equipment_id`)

#### 5. جدول الأسرة الفعلي (`beds`)
- `id` (UUID, PK)
- `hospital_id` (UUID, FK -> `hospitals.id`, ON DELETE RESTRICT)
- `bed_number` (VARCHAR(50), NOT NULL) — مثل: "ICU-04"
- `bed_type_id` (UUID, FK -> `bed_types.id`, ON DELETE RESTRICT)
- `status` (ENUM: `AVAILABLE`, `CLEANING`, `RESERVED`, `OCCUPIED`, default `AVAILABLE`)
- `version` (INT, default `1`, NOT NULL) — لدعم القفل التفاؤلي (Optimistic Locking)
- `updated_at` (TIMESTAMPTZ, default `NOW()`)
- **القيد الفريد (Unique Constraint)**: `UNIQUE(hospital_id, bed_number)` لمنع تكرار رقم السرير في نفس المستشفى.

#### 6. جدول طلبات حجز الأسرة (`bed_requests`)
- `id` (UUID, PK)
- `reference_code` (VARCHAR(20), UNIQUE, NOT NULL) — كود البحث والمتابعة (مثل `NBD-2611-0042`)
- `hospital_id` (UUID, FK -> `hospitals.id`, ON DELETE RESTRICT)
- `bed_type_id` (UUID, FK -> `bed_types.id`, ON DELETE RESTRICT)
- `allocated_bed_id` (UUID, FK -> `beds.id`, NULLable) — يتم ربطه فور الموافقة
- `patient_name` (VARCHAR(150), NOT NULL)
- `contact_phone` (VARCHAR(20), NOT NULL)
- `notes` (TEXT, NULL)
- `status` (ENUM: `PENDING`, `APPROVED`, `REJECTED`, `EXPIRED`, `ADMITTED`, `CANCELLED`, default `PENDING`)
- `expires_at` (TIMESTAMPTZ, NULL) — وقت انتهاء الحجز المؤقت في حال عدم وصول المريض
- `created_at` (TIMESTAMPTZ, default `NOW()`)

#### 7. جدول التقييمات وتجارب المرضى (`reviews`)
- `id` (UUID, PK)
- `hospital_id` (UUID, FK -> `hospitals.id`, ON DELETE CASCADE)
- `request_id` (UUID, FK -> `bed_requests.id`, UNIQUE, NULLable) — لربط التقييم بحجز حقيقي
- `author_name` (VARCHAR(150), NOT NULL)
- `relation` (VARCHAR(50)) — مريض سابق / مرافق
- `rating_overall` (SMALLINT, CHECK `rating_overall BETWEEN 1 AND 5`)
- `rating_cleanliness` (SMALLINT, CHECK `rating_cleanliness BETWEEN 1 AND 5`)
- `rating_equipment` (SMALLINT, CHECK `rating_equipment BETWEEN 1 AND 5`)
- `rating_staff` (SMALLINT, CHECK `rating_staff BETWEEN 1 AND 5`)
- `comment` (TEXT, NOT NULL)
- `helpful_likes` (INT, default `0`)
- `is_approved` (BOOLEAN, default `TRUE`)
- `created_at` (TIMESTAMPTZ, default `NOW()`)

#### 8. جدول سجلات التدقيق الجنائي للأمان (`audit_logs`)
- `id` (UUID, PK)
- `hospital_id` (UUID, FK -> `hospitals.id`, NULLable)
- `user_id` (UUID, FK -> `hospital_users.id`, NULLable)
- `action` (VARCHAR(100), NOT NULL) — e.g., `BED_STATUS_CHANGED`, `REQUEST_APPROVED`, `REQUEST_REJECTED`
- `entity_type` (VARCHAR(50), NOT NULL)
- `entity_id` (UUID, NOT NULL)
- `old_values` (JSONB, NULL)
- `new_values` (JSONB, NULL)
- `ip_address` (INET, NULL)
- `user_agent` (TEXT, NULL)
- `created_at` (TIMESTAMPTZ, default `NOW()`)

---

### 5.2 الحل الهندسي الحاسم لمنع الحجز المزدوج (Preventing Race Conditions & Double Booking)

في بيئات الرعاية الصحية، يشكل الحجز المزدوج لسرير عناية مركزة خطراً مهدداً للحياة (Life-threatening Bug). للتعامل مع هذا التحدي التقني:

#### 1. القفل المتشائم على مستوى قاعدة البيانات (Pessimistic Row-Level Locking)
عند موافقة مسؤول المستشفى على طلب حجز سرير، يجب أن تنفذ العملية داخل **Transaction** معزول، باستخدام التعليمة `SELECT ... FOR UPDATE`:

```sql
BEGIN;

-- 1. البحث عن سرير متاح ومطابق وقفل السطر لمنع أي عملية أخرى من لمسه
SELECT id FROM beds 
WHERE hospital_id = $hospital_id 
  AND bed_type_id = $bed_type_id 
  AND status = 'AVAILABLE'
ORDER BY bed_number ASC 
LIMIT 1 
FOR UPDATE;

-- في حال لم يتم العثور على أي سرير (تم حجزه من طلب متزامن قبله بأجزاء من الثانية)
-- يتم التراجع فوراً وإعلام المسؤول بفشل الحجز

-- 2. تحديث حالة السرير المحدد فورياً إلى محجوز
UPDATE beds 
SET status = 'RESERVED', updated_at = NOW(), version = version + 1
WHERE id = $allocated_bed_id;

-- 3. تحديث الطلب وتحديد مهلة صلاحية الحجز (90 دقيقة)
UPDATE bed_requests 
SET status = 'APPROVED', 
    allocated_bed_id = $allocated_bed_id, 
    expires_at = NOW() + INTERVAL '90 minutes'
WHERE id = $request_id;

-- 4. تسجيل العملية في سجل التدقيق
INSERT INTO audit_logs (hospital_id, user_id, action, entity_type, entity_id, new_values)
VALUES ($hospital_id, $user_id, 'REQUEST_APPROVED', 'BED', $allocated_bed_id, '{"status": "RESERVED"}');

COMMIT;
```

#### 2. تحرير الأسرة المهجورة تلقائياً (Reservation Auto-Release Worker)
تشغيل مهمة دورية مجدولة (Scheduled Cron / Redis Worker) تفحص جدول `bed_requests` كل دقيقتين:
- إذا كان `status = 'APPROVED'` ووصل الوقت إلى `NOW() > expires_at` دون تأكيد دخول المريض (`ADMITTED`).
- يقوم النظام آلياً بتحويل حالة الطلب إلى `EXPIRED`، وإعادة حالة السرير إلى `AVAILABLE`، وإرسال تنبيه للمستشفى، وإخطار المريض عبر SMS بانتهاء المهلة الزمنية لحجز السرير الشاغر.

---

## 6. نطاق المنتج وخريطة الإصدارات (Product Scope & Roadmap)

```mermaid
gantt
    title خارطة طريق التطوير الهندسي — منصة نبضة (PSED16 Pilot Roadmap)
    dateFormat  YYYY-MM-DD
    section المرحلة الأولى (MVP Pilot)
    إعداد قاعدة بيانات PostgreSQL وتصميم الـ DDL      :done, p1, 2026-11-25, 5d
    بناء واجهة REST API ومصادقة JWT & RBAC          :active, p2, 2026-11-30, 7d
    ربط لوحة التحكم وإدارة الأسرة اللحظية             : p3, 2026-12-07, 7d
    ربط بوابة الرسائل SMS ونظام الـ Locks لمنع الازدواج : p4, 2026-12-14, 5d
    اختبار ميداني في 5 مستشفيات بالمنيا             : p5, 2026-12-19, 7d
    section المرحلة الثانية (V2)
    ربط GPS وحساب المسافات الجغرافية الدقيقة          : v1, 2027-01-01, 10d
    نظام نقل الحالات بين المستشفيات (Inter-hospital)  : v2, 2027-01-11, 12d
    بوابة مسؤولي الإسعاف الميداني                   : v3, 2027-01-23, 10d
    section المرحلة الثالثة (Future AI)
    خوارزمية التنبؤ بمواعيد خروج المرضى والأسرة الشاغرة : f1, 2027-02-05, 20d
```

### 6.1 نطاق النسخة التجريبية الأولى (MVP Scope - Minya Pilot)
ما **يجب** تنفيذه بدقة للتشغيل التجريبي الحقيقي في محافظة المنيا وعرضه للجنة التحكيم:
1. **الواجهة**: واجهة المريض (البحث والحجز ومتابعة الـ Ref) + لوحة تحكم المستشفى ببيانات حقيقية متزامنة عبر API.
2. **قاعدة البيانات**: PostgreSQL سحابية أو محلية مربوطة بـ Prisma ORM.
3. **الحماية والصلاحيات**: تسجيل دخول آمن لأطقم المستشفيات مع عزل صلاحيات كل مستشفى عن الأخرى.
4. **منع الحجز المزدوج**: تطبيق Database Locks ومهلة الحجز (TTL 90 Minutes).
5. **الرسائل**: تفعيل بوابة SMS حقيقية أو هجينة (Real SMS integration) عبر مزود خدمة لإرسال كود المتابعة للمريض.
6. **النطاق الميداني**: إدراج 5 إلى 7 مستشفيات رئيسية في المنيا (مثل مستشفى المنيا الدولي، السلامة، دار الشفاء، الصفوة، عمر بن الخطاب).

### 6.2 نطاق النسخة الثانية (Version 2 Scope)
1. **نظام التوجيه والخرائط الحقيقي (GIS / PostGIS)**: حساب زمن القيادة المتوقع (Drive Time ETA) وفق حركة المرور الحية باستخدام OpenStreetMap / Mapbox بدلاً من الترتيب النصي للمناطق.
2. **بروتوكول التحويل بين المستشفيات (Inter-Hospital Bed Transfer)**: تمكين طبيب الطوارئ في مستشفى من طلب تحويل مريض مباشرة لمستشفى آخر تتوفر به عناية مركزة شاغرة دون تحميل العبء على أهل المريض.
3. **بوابة أطقم الإسعاف (Paramedic Mobile Portal)**: تطبيق مخصص لمسعفي سيارات الإسعاف لحجز السرير أثناء نقل الحالة الحرجة على الطريق.

### 6.3 القدرات المستقبلية ودور الذكاء الاصطناعي (Future & Real AI Value)
> [!IMPORTANT]
> **مبدأ صارم للجنة التحكيم**: نرفض تماماً دمج أدوات ذكاء اصطناعي لأغراض الدعاية فقط (No Vanity AI / Generic Chatbots). يُقترح الذكاء الاصطناعي فقط في نقطتين تحلان مشكلة تشغيلية سريرية ذات عائد مقاس:

1. **التنبؤ الذكي بمدد الإقامة وتفريغ الأسرة (Predictive Bed Turnover - ML Regression Model)**:
   - *المشكلة*: المستشفيات تعلن فقط عن الأسرة الشاغرة حالياً، ولا يعرف أهل المريض متى سيتاح سرير في مستشفى ممتلئ.
   - *الحل الهندسي*: تدريب نموذج تعلم آلة (XGBoost / Random Forest) على بيانات دخول المرضى وعمرهم والتشخيص الطبي ومعدل الإشغال، لتوقع خروج المريض وتفريغ السرير خلال الـ 12 أو 24 ساعة القادمة بدقة تصل لـ 85%، مما يتيح التخطيط المسبق لحالات الإحالة.
2. **التصنيف والفرز الأولي للتقارير الطبية (Document OCR & Acuity Triage Assistant)**:
   - استخدام الرؤية الحاسوبية ومعالجة اللغات الطبيعية الطبية لقراءة صورة تقرير خروج العناية أو إحالة الطبيب المكتوبة بخط اليد واستخراج نوع السرير والأجهزة المطلوبة تلقائياً، لمنع المريض غير المتخصص من حجز سرير غير ملائم لحالته.

---

## 7. متطلبات الأمان، الخصوصية، والسلامة الطبية (Security & Medical Safety)

### 7.1 المصادقة وإدارة الصلاحيات (Authentication & RBAC)
- اعتماد معيار **JSON Web Tokens (JWT)** مع تقسيم التوكنز:
  - `Access Token`: صلاحية قصيرة (15 دقيقة) تحفظ في الذاكرة (Memory).
  - `Refresh Token`: صلاحية ممتدة (7 أيام) تحفظ في كوكيز آمنة ومحمية (`HttpOnly`, `Secure`, `SameSite=Strict`).
- التحكم بالوصول على مستوى الدور والمورد (**Role & Resource-Based Access Control**):
  - لا يمكن لموظف مستشفى أ تعديل أو الاطلاع على أسرة أو طلبات مستشفى ب.
  - المشرف العام فقط (`SUPERADMIN`) يملك صلاحيات اعتماد المستشفيات أو الاطلاع على الإحصائيات الشاملة.

### 7.2 خصوصية المريض والامتثال للقوانين (Patient Privacy & Legal Compliance)
- الامتثال لـ **قانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020**:
  - **مبدأ تقليل البيانات (Data Minimization)**: عدم طلب الرقم القومي أو العنوان التفصيلي أو التاريخ المرضي في طلب الحجز؛ يكفي الاسم ورقم الهاتف والملاحظات اللوجستية.
  - **حماية أرقام الهواتف (Phone Masking)**: إخفاء أرقام هواتف المرضى في السجلات العامة واستعراضها للمستشفى المعني بالحجز فقط.

### 7.3 ضمان حداثة البيانات الطبية ومكافحة البيانات المضللة (Data Freshness & Stale Alarms)
- من أخطر التحديات في المنصات الصحية هو عرض سرير "متاح" بينما شغلته المستشفى داخلياً دون تحديث الموقع.
- **آلية الحماية**:
  - إذا لم يقم المستشفى بتأكيد أو تحديث حالات أسرتها خلال **120 دقيقة**، تتحول شارة المستشفى تلقائياً إلى حالة **"في انتظار تأكيد المستشفى (Stale Warning)"** باللون الرمادي، ويتم إرسال إشعار تذكير فوري لطاقم التمريض بالمستشفى لتحديث النظام.

### 7.4 إخلاء المسؤولية الطبية والتأكيد الصريح (Medical Disclaimer)
- الحفاظ على شريط الطوارئ البارز (123 للإسعاف) في كل صفحات المنصة.
- إقرار إلكتروني واضح يوضح أن طلب السرير هو "حجز مبدئي مشروط بموافقة واستقبال الطوارئ"، لتجنب أي مسؤولية قانونية أو سوء فهم من ذوي الحالات الحرجة.

---

## 8. مصفوفة المخاطر التقنية وسبل الحد منها (Technical Risks Matrix)

| الخطر التقني (Risk) | الاحتمالية | الأثر | خطة المواجهة والحد من الخطر (Mitigation Strategy) |
| :--- | :---: | :---: | :--- |
| **تضارب الحجز لسرير واحد (Race Conditions)** | متوسط | **كارثي** | تطبيق القفل المتشائم (`SELECT FOR UPDATE`) وعزل المعاملات البنكية (ACID Transactions) في قاعدة البيانات. |
| **عدم التزام أطقم المستشفيات بتحديث الحالات** | مرتفع | **عالي** | تبسيط واجهة المستشفى إلى "ضغطة زر واحدة"، فرض فترات صلاحية للبيانات (TTL Stale Alarm)، وربط التحديث بنقاط تقييم دورية للمستشفى. |
| **انقطاع شبكة الإنترنت في بيئة المعرض بـ PSED** | متوسط | **عالي** | الاحتفاظ بنسخة `html-version/` كنسخة احتياطية محلية 100% تعمل دون إنترنت لضمان استمرار العرض أمام لجان التحكيم دون أي مفاجآت. |
| **هجمات الحرمان من الخدمة وإغراق الحجوزات الوهمية (Spam Bookings)** | متوسط | **متوسط** | تطبيق Rate Limiting على مستوى العناوين (IPs)، والتحقق من صحة أرقام الهواتف عبر رسائل OTP للحد من الطلبات العشوائية. |

---

## 9. وثيقة تسجيل القرار المعماري (Architecture Decision Record - ADR)

### ADR-001: الانتقال من نموذج الـ Prototype إلى معمارية Production MVP لـ PSED16

- **الحالة (Status)**: معتمد وموصى به (**Accepted & Recommended**).
- **التاريخ**: نوفمبر 2026.
- **صانع القرار**: استشاري المعمارية وإدارة المنتجات لمنصة نبضة.

#### السياق (Context)
تمتلك منصة "نبضة" نسختين في الكود: نسخة React متقدمة في `src/` ونسخة HTML/Vanilla JS في `html-version/`. يستعد الفريق لعرض المشروع والمنافسة في يوم هندسة بورسعيد السادس عشر (PSED16) والتمهيد لتشغيل تجريبي حقيقي في مستشفيات المنيا. يتطلب ذلك بنية برمجية قابلة للتوسع ومستقرة هندسياً.

#### القرار المعماري (Decision)
1. **اعتماد الواجهة**: الاستمرار بنسخة React 18 في `src/` بعد تحويلها إلى Vite React SPA قياسي، للاستفادة الكاملة من قوة TypeScript والـ Component Reusability وتكاملها الطبيعي مع الـ APIs.
2. **الواجهة الخلفية**: بناء Backend مستقل باستخدام Node.js (TypeScript) + Express.js + PostgreSQL + Socket.IO.
3. **الحجز اللحظي**: منع الحجز المزدوج عبر Database Transactions مع `SELECT ... FOR UPDATE` ومهلة زمنية ذاتية الإلغاء للحجز (TTL 90 Minutes).
4. **العرض الميداني**: الاحتفاظ بنسخة `html-version/` كنسخة طوارئ (Fallback Offline Demo) جاهزة للعمل بنقرة واحدة داخل المعرض في حال انقطاع خوادم السحابة أو الإنترنت.

#### العواقب الإيجابية (Consequences)
- بناء منصة ذات مصداقية هندسية وأكاديمية متوافقة مع معايير لجان تحكيم المسابقات البرمجية الكبرى.
- حل نهائي لأخطر مشكلة في إدارة الأسرة الطبية (Double Booking).
- كود موثق، معياري، ونظيف يسهل تسليمه لأي جهة صحية أو حاضنة أعمال لتبني المشروع رسمياً.
