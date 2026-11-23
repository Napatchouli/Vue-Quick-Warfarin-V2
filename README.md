# Quick Warfarin V2

เว็บแอป Vue สำหรับช่วยจัดระเบียบการประเมิน INR, การปรับ total weekly dose (TWD), การออกแบบชุดยา และการวางแผนติดตามผลของ warfarin

> เครื่องมือนี้เป็น clinical decision-support companion ไม่ใช่คำสั่งรักษา ผู้ใช้งานต้องตรวจสอบกับแนวทางของหน่วยงานและ clinical judgment ทุกครั้ง

## ฟีเจอร์

- INR guideline แบบ quick reference
- Dosing calculator พร้อม validation และ safety gate สำหรับ major bleeding
- ค้นหาชุดยาให้ตรงกับ TWD และ tablet strengths ที่เลือก
- คำนวณ follow-up date และตารางยารายวัน
- UI โทนแดง-ขาว ใช้ Noto Sans Thai Looped, Lucide icons และ shadcn-style Vue primitives
- รองรับ responsive layout, keyboard focus และ reduced-motion preference

## Tech stack

- Vue 3 + Vite
- Tailwind CSS v4
- Local shadcn-style components ใน `src/components/ui`
- Lucide Vue icons
- Node.js built-in test runner

## เริ่มต้นใช้งาน

ต้องใช้ Node.js 22 ขึ้นไป

```bash
npm ci
npm run dev
```

เปิด URL ที่ Vite แสดงใน terminal โดย deployment บน GitHub Pages ใช้ base path `/Vue-Quick-Warfarin-V2/`

## Commands

```bash
npm run dev       # start local development server
npm test          # run calculation/date regression tests
npm run build     # create production build in dist/
npm run preview   # preview the production build locally
npm run deploy    # publish dist/ to the gh-pages branch
```

## Deployment

การ push ไปที่ `main` จะ build และ deploy ผ่าน GitHub Actions ใน `.github/workflows/deploy.yml`

สำหรับ deploy จากเครื่องแบบ manual:

```bash
npm run build
npm run deploy
```

ต้องมีสิทธิ์ push ไปยัง repository และตั้งค่า GitHub Pages ให้ source เป็น `gh-pages` branch หาก repository ยังไม่ได้ตั้งค่าไว้

## โครงสร้างสำคัญ

```text
src/
  components/       หน้าหลักและ workflow components
  components/ui/    shadcn-style Vue primitives
  utils/            pure calculation/date helpers
  assets/           warfarin regimen data
tests/              regression tests
docs/TICKETS.md     implementation tickets และ acceptance criteria
```

## แก้ Vite EPERM บน Windows

หาก dev server แจ้งว่าไม่สามารถ unlink ไฟล์ใน `node_modules/.vite` ให้หยุด dev server เดิมก่อน แล้วลบเฉพาะ cache นี้:

```powershell
Remove-Item -LiteralPath ".\\node_modules\\.vite" -Recurse -Force
npm run dev
```

ไม่จำเป็นต้องลบ `node_modules` ทั้งชุด

## Verification

ก่อนส่งงานควรรันอย่างน้อย:

```bash
npm test
npm run build
npm audit --audit-level=high
```
