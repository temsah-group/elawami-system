# سيستم العوامي لقطع غيار السيارات

كاشير ومخزن ومشتريات لمحل واحد. بيشتغل على جهاز المحل، والداتا متخزنة على MongoDB Atlas.

```
alawami-system/
├── backend/    Node.js + Express + Mongoose (الـ API والدخول والصلاحيات)
├── frontend/   React + Vite (الشاشات)
└── design/     التصميم المبدئي (mockup.html) وصور الشاشات
```

## أول مرة

1. **Atlas:** اعمل Cluster مجاني (M0)، وبعدين:
   - Database Access: اعمل مستخدم للداتا بيز.
   - Network Access: ضيف IP جهاز المحل (أو `0.0.0.0/0` لو الـ IP بيتغير).
   - Connect → Drivers: انسخ رابط الاتصال.
2. انسخ `backend/.env.example` باسم `backend/.env`، وحط فيه `MONGODB_URI` و`JWT_SECRET` و`ADMIN_PASSWORD`.
3. ```
   npm install
   npm run seed:admin      # بيعمل حساب صاحب المحل
   ```
   بعدها امسح `ADMIN_PASSWORD` من `.env`.
4. **داتا تجريبية (اختياري):** `npm run seed:demo` بيضيف 36 قطعة غيار، وبائع تجريبي باسم `ahmed` وكلمة سر `ahmed123`.
   ولو عايز تمسح القطع التجريبية: `npm run seed:demo -- --clear`

## التشغيل

- **على جهاز المحل:** `npm run build` مرة واحدة، وبعدين `npm start`، وافتح http://localhost:5050
- **وقت التطوير:** `npm run dev:backend` في ترمنال، و`npm run dev:frontend` في ترمنال تاني، وافتح http://localhost:5173
- **تجربة من غير Atlas:** `npm run build` وبعدين `npm run dev:memory`، وافتح http://localhost:5050
  الداتا هنا مؤقتة وبتتمسح لما تقفل. المستخدمين: `admin` / `admin123` (صاحب المحل)، و`ahmed` / `ahmed123` (بائع).

## الدخول والصلاحيات

- الدخول باسم مستخدم وكلمة سر. كلمة السر متخزنة مشفرة (bcrypt)، والجلسة بتخلص بعد `JWT_EXPIRES_IN`.
- بعد 5 محاولات غلط لنفس المستخدم، الدخول بيتقفل 10 دقايق.
- الأدوار: `owner` (صاحب المحل، معاه كل الصلاحيات)، و`staff` (بائع). الصلاحيات متعرفة في `backend/src/config/permissions.js`.
- الباك بيسمع على `127.0.0.1` بس، يعني مفيش جهاز تاني على الشبكة يقدر يوصله.

> محتاج Node.js 22 أو أحدث، وده مش بيشتغل على ويندوز 7. جهاز المحل لازم يكون ويندوز 10 أو أحدث.
