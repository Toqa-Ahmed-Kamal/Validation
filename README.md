# React + Windows Authentication (Active Directory)

مشروع Full Stack يحتوي على:
- `client`: React (Vite)
- `server`: ASP.NET Core Web API مع `Negotiate` (Windows Authentication)

## ما الذي يفعله المشروع؟
- المتصفح يرسل هوية Windows الحالية تلقائيًا عبر `Negotiate`.
- API endpoint: `GET /api/auth/me` (محمية) ترجع:
  - اسم المستخدم (`DOMAIN\\username`)
  - الدومين و`samAccountName`
  - نوع المصادقة
  - Claims (بما فيها Role وGroup SID من Active Directory token)

## المتطلبات
- Windows machine منضمة إلى Domain.
- المستخدم logged in بحساب Domain.
- .NET SDK 10+
- Node.js 20+

## التشغيل
### 1) تشغيل الـ API
```powershell
cd server
dotnet run --launch-profile http
```
API تعمل على: `http://localhost:5006`

### 2) تشغيل React
```powershell
cd client
npm run dev
```
Client تعمل على: `http://localhost:5173`

> تم إعداد Vite proxy بحيث أي طلب `/api/*` يروح تلقائيًا إلى `http://localhost:5006`.

## اختبار المصادقة
- افتح `http://localhost:5173`
- الصفحة ستطلب `GET /api/auth/me` مع `credentials: include`
- إذا كل شيء مضبوط سترى بيانات حساب Windows الحالي.

## ملفات تم تعديلها
- `server/Program.cs`
- `client/src/App.jsx`
- `client/src/App.css`
- `client/src/index.css`
- `client/vite.config.js`
