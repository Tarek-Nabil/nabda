# Minya Bed Finder

# Build Bed Link — Hospital Bed Finder

Create a complete, beautiful, responsive Arabic healthcare web application called **Bed Link**.

Bed Link is a hackathon MVP prototype that helps patients and their families find suitable hospital beds in private hospitals in Minya Governorate, Egypt.

The main goal is to make finding a suitable bed simple, fast, and accessible, especially for families dealing with stressful medical situations.

IMPORTANT: Build a working, interactive web application, not just a static design. Prioritize a polished user interface and a complete demonstration flow.

# 1. TECH STACK

- React with JavaScript.

- Bootstrap 5.3 for layout, responsive grids, cards, buttons, forms, and modals.

- Custom CSS for the visual identity.

- Bootstrap Icons or Lucide icons.

- React Router for page navigation.

- Do NOT use Tailwind CSS.

- Use local demo data so the prototype works immediately without backend credentials.

- Structure the code so Supabase can be connected later for persistent data, authentication, and real-time updates.

- All main features must work with the demo data.

- Do not require the user to create an account to search for a bed or submit a demo request.

# 2. LANGUAGE AND BRAND IDENTITY

Website name: Bed Link

Arabic subtitle: دليل الأسرة بالمستشفيات الخاصة

All user-facing interface text must be in Arabic.

Use proper RTL layout across the entire application, including:

- Navigation.

- Forms.

- Cards.

- Buttons.

- Modals.

- Tables.

- Confirmation messages.

Keep the brand name Bed Link in English in the logo.

Design a premium, modern healthcare experience.

Color palette:

- Primary teal: #087F73.

- Dark teal: #075E57.

- Soft mint: #E8F5F2.

- White: #FFFFFF.

- Background: #F7F9FA.

- Main text: #183B3A.

- Available: green.

- Limited availability: amber.

- Full: red.

- Pending confirmation: gray or amber.

Use Cairo or Tajawal for Arabic typography.

Use rounded cards, subtle shadows, generous spacing, elegant icons, smooth hover effects, and restrained animations.

Avoid clutter, excessive gradients, tiny text, and unnecessary UI elements.

The design must look impressive during a live hackathon presentation and remain extremely easy for non-technical users.

# 3. NAVIGATION BAR

Create a responsive navigation bar with:

- Bed Link logo with a medical cross or heart-pulse icon.

- الرئيسية

- ابحث عن سرير

- كيفية الاستخدام

- زر رئيسي: ابحث الآن

Keep the navbar compact and elegant.

On mobile, use a clean Bootstrap-compatible collapsible navigation menu.

# 4. HOMEPAGE — SEARCH FOR A BED

Create an attractive hero section with a subtle healthcare illustration or a high-quality hospital-related image.

Main headline:

"سرير مناسب، في وقت أقل"

Subtitle:

"ابحث عن المستشفيات الخاصة في المنيا، وقارن بين الأسرة والتجهيزات والأسعار التقديرية في مكان واحد."

Add a prominent search card titled:

"ما نوع السرير الذي تحتاجه؟"

Search form fields:

## Location

Use a dropdown containing:

- مدينة المنيا

- المنيا الجديدة

- ملوي

- سمالوط

- بني مزار

- أبو قرقاص

- جميع المناطق

## Bed type

Use clear selectable options:

- عناية مركزة ICU

- سرير إقامة عادي

- عناية مركزة لحديثي الولادة NICU

- سرير عزل

## Required equipment

Use checkboxes:

- أكسجين

- جهاز تنفس صناعي Ventilator

## Maximum estimated daily budget

Options:

- بدون تحديد ميزانية

- حتى 3000 جنيه

- حتى 3500 جنيه

- حتى 4000 جنيه

Add a large primary button:

"اعرض المستشفيات المتاحة"

All filters must actually affect the search results.

After clicking the search button, navigate to the results page and pass the selected filters.

Add a small reassurance message:

"لا تحتاج إلى إنشاء حساب للبحث عن سرير."

Add a clear disclaimer:

"هذا نموذج تجريبي. بيانات الأسرة والأسعار المعروضة ليست بيانات مؤكدة من المستشفيات."

# 5. HOSPITAL RESULTS PAGE

Create a dedicated page titled:

"المستشفيات المناسبة لبحثك"

At the top, show a compact summary of the user's selected:

- Location.

- Bed type.

- Required equipment.

- Maximum budget.

Include an option to edit filters and search again.

Display a result count and sorting options:

- الأقرب أولًا.

- الأقل سعرًا.

- الأكثر في عدد الأسرة المتاحة.

Hospital cards must look premium and consistent.

Each card should include:

- Hospital name.

- Hospital image.

- Area and address, when verified.

- Approximate distance, when reliable location coordinates are available.

- Requested bed type.

- Number of available matching beds.

- Equipment availability.

- Estimated price per day, if known.

- Last availability update.

- Availability status badge.

- Button: التفاصيل.

- Button: اطلب حجز سرير.

Sort by distance only when the distance is based on reliable location data. Otherwise, label distances as approximate or sort by area without inventing precise measurements.

## Availability statuses

Use these exact Arabic status labels:

- "متاح" — green badge.

- "متاح سرير واحد" — amber badge.

- "مكتمل — لا توجد أسرة متاحة" — red badge.

- "في انتظار تأكيد المستشفى" — neutral badge.

Availability rules:

- A hospital is listed as available in the demo only if the sample data contains at least one matching bed.

- If zero matching beds remain, display the hospital as full.

- A full hospital must not allow a reservation for the unavailable bed type.

- If availability is stale or unverified, do not imply that it is confirmed.

- Do not hide full hospitals; show them with a disabled reservation button and a clear explanation.

If there are no matching hospitals, display an elegant empty state:

"لم نجد مستشفيات مطابقة لاختياراتك."

Add a button:

"تعديل البحث"

# 6. PRIVATE HOSPITALS IN MINYA

Focus exclusively on private hospitals and private healthcare facilities in Minya Governorate.

Do not include government hospitals, university hospitals, military hospitals, or other public facilities in the current prototype.

Use these names as an initial research list, subject to verification of their current official names and private-sector status:

- مستشفى المنيا الدولي.

- مستشفى السلامة بالمنيا.

- مستشفى دار الشفاء بالمنيا.

- مستشفى الصفوة بملوي.

- مستشفى مصر المحبة ببني مزار.

- مستشفى عمر بن الخطاب التخصصي بالمنيا.

- مستشفى أبو السعود بالمنيا.

Before using each name as a real facility, verify its identity, location, and private status where possible.

Do not invent official addresses, phone numbers, bed counts, prices, or equipment availability.

If a name or location cannot be verified, do not present it as verified real-world information.

## Images

Use authentic, publicly available images of each hospital only when the image can be reliably matched to that hospital.

If an authentic photo is unavailable:

- Use a generic hospital image or licensed healthcare stock photo.

- Do not imply that a stock image is an actual photograph of the named hospital.

- Keep image styling consistent across all cards.

## Demo bed data

Because this is a hackathon prototype, create a clearly separated demo dataset for demonstrating the interface.

Include multiple example hospitals with different:

- Bed types.

- Available bed counts.

- Equipment.

- Illustrative prices.

- Sample update timestamps.

- Availability statuses.

Ensure some sample hospitals are available, some have one remaining bed, and some are full.

Use clearly labeled sample data only. Never represent these numbers as actual hospital inventory.

Add a visible badge to the results page:

"بيانات تجريبية"

Include the disclaimer:

"لم يتم تأكيد توافر الأسرة أو الأسعار من المستشفيات."

# 7. HOSPITAL DETAILS PAGE

When the user clicks "التفاصيل", open a dedicated details page or an accessible modal.

Show:

- Hospital name and image.

- Area and verified address, if available.

- Bed type selected by the user.

- Number of matching demo beds.

- Required equipment.

- Estimated daily cost.

- Last sample update time.

- Map link only when the location is verified.

Include a prominent button:

"اطلب حجز سرير"

Clearly explain that the hospital must confirm availability before the reservation is considered confirmed.

# 8. BED REQUEST FORM

When the user clicks "اطلب حجز سرير", open a clean, simple Arabic form.

Required fields:

- اسم المريض بالكامل.

- رقم هاتف الشخص المسؤول عن الحجز.

- المستشفى المختارة.

- نوع السرير المطلوب.

Optional field:

- ملاحظات إضافية غير حساسة.

Support Egyptian phone numbers and the +20 country code.

Validate required fields and display friendly Arabic validation messages.

Do not ask for:

- National ID.

- Detailed medical history.

- Unnecessary personal information.

Prevent a request from being submitted for a bed type that has zero availability in the demo dataset.

When the user submits the form:

- Generate a unique demo request reference such as BL-DEMO-1001.

- Save the request in local demo application state.

- Display a polished confirmation screen.

- Show the hospital name.

- Show the requested bed type.

- Show the request reference.

- Set the initial status to "في انتظار تأكيد المستشفى".

Confirmation headline:

"تم إرسال طلبك بنجاح!"

Supporting text:

"طلبك الآن في انتظار تأكيد المستشفى. إرسال الطلب لا يعني أن السرير تم حجزه بشكل نهائي."

Add buttons:

- العودة إلى نتائج البحث.

- عرض تفاصيل الطلب.

Do not claim that the hospital has received the request in the real world.

# 9. SMS NOTIFICATIONS

Prepare the application architecture for a future real SMS integration.

If no SMS provider is configured:

- Show the on-screen confirmation.

- Display a clearly labeled message: "رسالة SMS تجريبية — لم يتم الإرسال."

- Do not claim a real SMS has been sent or delivered.

Create a clean integration point for a backend SMS service that supports Egyptian phone numbers.

Never expose API keys in the frontend.

A future real integration should support notifications when:

- The request is submitted.

- The hospital confirms the request.

- The hospital rejects the request.

Send real notifications only when the backend and provider are properly configured and the user has consented.

# 10. HOSPITAL DEMO DASHBOARD

Add a separate navigation entry:

"لوحة تحكم المستشفى — Demo"

Create a professional dashboard with summary cards:

- إجمالي الأسرة التجريبية.

- الأسرة المتاحة.

- الأسرة المشغولة.

- الأسرة المحجوزة.

- الأسرة قيد التنظيف.

- طلبات الحجز الجديدة.

Create a beds table with:

- رقم السرير.

- نوع السرير.

- التجهيزات.

- الحالة الحالية.

- آخر تحديث.

- زر تعديل الحالة.

Supported statuses:

- متاح.

- قيد التنظيف.

- محجوز.

- مشغول.

Create a reservation requests section showing:

- رقم الطلب.

- اسم المريض.

- نوع السرير.

- رقم التواصل، مع إخفاء جزء منه عند العرض.

- حالة الطلب.

- أزرار الموافقة والرفض.

When an administrator approves a request:

- Check that a matching bed remains available.

- Prevent the same bed from being assigned to multiple confirmed requests.

- Update the request and bed statuses consistently.

- Show a success message.

When a request is rejected:

- Update the request status.

- Keep bed availability consistent.

If the application uses local demo data, clearly label these actions as simulated.

Do not imply that the dashboard is connected to a real hospital.

# 11. EMERGENCY SEARCH

Add a prominent but calm button:

"بحث سريع عن سرير"

This should take the user directly to the search form.

Keep the flow short and accessible.

Do not use AI to diagnose patients or determine medical urgency.

Show a clear Arabic warning:

"في الحالات الطبية المهددة للحياة، اتصل بخدمات الإسعاف فورًا. Bed Link نموذج للبحث عن الأسرة ولا يغني عن الرعاية الطبية الطارئة."

# 12. FUNCTIONAL REQUIREMENTS

The following must work:

- Navigation between pages.

- Arabic RTL layout.

- Search filters.

- Filtering by location, bed type, equipment, and budget.

- Sorting results.

- Hospital details.

- Reservation form validation.

- Unique demo request references.

- Confirmation screen.

- Hospital demo dashboard.

- Bed-status updates.

- Approve and reject actions.

- Full-hospital reservation prevention.

- Responsive mobile and desktop layouts.

- Empty states and error messages.

Use reusable React components for the navbar, search form, hospital cards, status badges, booking form, confirmation screen, and dashboard.

Keep the data model clean so a backend can be added later.

# 13. FINAL DESIGN QUALITY

The result must feel like a polished real product suitable for a hackathon demonstration.

Prioritize:

1. Beautiful Arabic homepage.

2. Functional bed search.

3. Attractive hospital results cards.

4. Clear available/full status.

5. Simple reservation flow.

6. Elegant confirmation screen.

7. Functional hospital demo dashboard.

8. Clear distinction between demo data and verified information.

Do not overcomplicate the MVP with unnecessary features.

Build the complete application and verify the core user journey from searching for a bed to submitting a demo request and processing it through the hospital dashboard.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b22ca88d-91c1-596e-892d-7d10e98f3ca5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
