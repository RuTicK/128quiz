# PDPA 128 Self-Assessment WebApp

เว็บแอปพลิเคชันแบบประเมินความพร้อมมาตรฐานการคุ้มครองข้อมูลส่วนบุคคล (**128 ข้อ 10 ด้าน**) อ้างอิงประกาศสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (สคส.) พ.ศ. 2569

## คุณสมบัติหลัก
- **ไม่เก็บชื่อหรือข้อมูลติดต่อ:** ไม่ต้องสมัครสมาชิกหรือเข้าสู่ระบบ เก็บเฉพาะข้อมูลบริบทองค์กร 5 รายการ (ประเภทธุรกิจตามเกณฑ์ สคส., หมวดอุตสาหกรรม TSIC 2009, ขนาดองค์กรตามเกณฑ์ SME, ฝ่าย/สายงาน, ระดับตำแหน่งงาน) และคำตอบเชิงสถิติ
- **ประเมินแยกทีละด้านได้ทันที:** สามารถเลือกทำและดูรายงานสรุปผลเฉพาะด้านที่ทำครบ หรือทำครบทั้งหมด 128 ข้อเพื่อรับผลประเมินภาพรวมและระดับการรับรอง
- **ระบบบันทึกอัตโนมัติในเบราว์เซอร์ (LocalStorage):** บันทึกคำตอบลงเครื่องทันทีที่คลิกเลือก ปิดหน้าเว็บหรือรีเฟรชแล้วกลับมาทำต่อจากจุดเดิมได้
- **กลไกคำนวณคะแนนมาตรฐาน สคส. (คำนวณซ้ำฝั่งเซิร์ฟเวอร์):** ตัดข้อ `N/A` ออกจากตัวหารอัตโนมัติ ตรวจสอบข้อบังคับกฎหมาย 106 ข้อครบ 100% และคำนวณคะแนน/ระดับการรับรองใหม่ทั้งหมดฝั่ง Google Apps Script
- **รายงานผลและ Radar Chart 10 ด้าน:** แสดงกราฟใยแมงมุมเปรียบเทียบคะแนนรายด้านกับเกณฑ์ 90% สรุปจุดแข็ง-จุดอ่อน รายการข้อกฎหมายที่ต้องเร่งแก้ไข และรองรับการพิมพ์/บันทึกเป็น **PDF**
- **เชื่อมต่อฐานข้อมูล Google Sheets อย่างปลอดภัย:** รองรับ Cloudflare Turnstile, Rate Limiting, Strict Input Whitelist, ป้องกัน Formula Injection และ K-anonymity ในตารางสรุป (`>= 5` ราย)
- **Self-Hosted Thai Font:** ฝังฟอนต์ `IBM Plex Sans Thai` ภายในแอป ไม่ส่งคำขอออกไปยัง Google Fonts

---

## การรันในเครื่องเพื่อพัฒนา (Local Development)

```bash
npm ci
npm run dev
```

---

## ขั้นตอนการเชื่อมต่อฐานข้อมูล Google Sheets และตั้งค่าความปลอดภัย

1. สร้าง **Google Sheet** ใน Google Drive ของบริษัท แล้วเปิด **ส่วนขยาย (Extensions) > Apps Script**
2. คัดลอกโค้ดทั้งหมดจาก [`google-apps-script/Code.gs`](google-apps-script/Code.gs) ไปวางและบันทึก
3. ตั้งค่า **Script Properties** (Project Settings > Script Properties):
   - `TURNSTILE_SECRET` — Secret Key จาก Cloudflare Turnstile *(แนะนำสำหรับ Production)*
   - `ALLOWED_HOSTNAMES` — ชื่อโดเมนบริษัทที่อนุญาต เช่น `quiz.company.com` (คั่นด้วยจุลภาคหากมีหลายโดเมน)
   - *(สำหรับทดสอบชั่วคราวก่อนเปิด Turnstile สามารถตั้ง `TURNSTILE_DISABLED` = `true` แล้วลบออกก่อนเปิดใช้งานจริง)*
4. เลือกฟังก์ชัน **`setupSheets`** แล้วกด **เรียกใช้ (Run)** 1 ครั้ง เพื่อสร้างชีต `Submissions` และ `Analytics_Summary`
   - หากมีข้อมูลเดิมอยู่ในชีตแล้ว แนะนำรัน **`findSuspiciousCells`** 1 ครั้งเพื่อตรวจหาเซลล์สูตรผิดปกติ
5. กด **Deploy > New deployment** (หรือ **Manage deployments > Edit > New version** เมื่ออัปเดตโค้ด)
   - ประเภท: **Web app** | ดำเนินการในชื่อ: **Me** | สิทธิ์เข้าถึง: **Anyone**
   - คัดลอก **Web App URL** (ลงท้ายด้วย `/exec`)

---

## ขั้นตอนการติดตั้งขึ้น Server และ Domain ของบริษัท (Self-Hosted Production)

เว็บแอปพลิเคชันนี้เป็น **Static Web App** (HTML/CSS/JS) วางไฟล์จากโฟลเดอร์ `dist/` บน Web Server ที่มีอยู่ได้เลย

### 1. Build ไฟล์สำหรับ Production
```bash
npm ci
npm run build
```

### 2. กำหนดค่าใน `dist/config.js` (แก้บนเซิร์ฟเวอร์ได้ทันทีโดยไม่ต้อง Build ใหม่)
```js
window.__APP_CONFIG__ = {
  GAS_WEBHOOK_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  TURNSTILE_SITE_KEY: '0x4AAAAAAA...', // Cloudflare Turnstile Site Key
  PRIVACY_NOTICE_URL: 'https://dbcgroup.asia/privacy-notice-training-other-activities/',
  ANALYTICS: {
    GA4_MEASUREMENT_ID: '', // เช่น 'G-XXXXXXXXXX' (โหลดเฉพาะเมื่อผู้ใช้ยอมรับคุกกี้ Analytics)
    GTM_ID: '',             // เช่น 'GTM-XXXXXXX' (โหลดเฉพาะเมื่อผู้ใช้ยอมรับคุกกี้ Analytics)
    META_PIXEL_ID: '',      // เช่น '123456789012345' (โหลดเฉพาะเมื่อผู้ใช้ยอมรับคุกกี้ Marketing)
  },
  BANNER_LINKS: {
    'dpo-in-action': '',
    'pdpa-in-action': '',
    'pdpa-audit': '',
    'banner-ads-website': '',
  },
};
```

### 3. นำไฟล์ใน `dist/` ไปวางบน Server ของบริษัท
- **Apache / cPanel:** อัปโหลดไฟล์ทั้งหมดใน `dist/` (รวม `.htaccess`) เข้า `public_html/` หรือโฟลเดอร์โดเมน
- **Nginx:** คัดลอก `dist/` ไปวางที่ `/var/www/pdpa-128-quiz` และใช้ [`deploy/nginx.conf.example`](deploy/nginx.conf.example)
- **Windows Server (IIS):** คัดลอก `dist/` และคัดลอก [`deploy/web.config.example`](deploy/web.config.example) ไปวางเป็น `web.config`

---

## Pre-Launch Checklist
- [ ] อัปเดต [`google-apps-script/Code.gs`](google-apps-script/Code.gs) บน Google Apps Script และ Deploy เป็น **New version**
- [ ] ตั้งค่า `TURNSTILE_SECRET` + `ALLOWED_HOSTNAMES` ใน Apps Script Properties และใส่ `TURNSTILE_SITE_KEY` ใน `dist/config.js`
- [ ] รัน `findSuspiciousCells()` บน Apps Script เพื่อตรวจชีตเดิม (หากมีข้อมูลอยู่แล้ว)
- [ ] ตรวจสอบ `dist/config.js` ว่ามี `GAS_WEBHOOK_URL` และ `PRIVACY_NOTICE_URL` ถูกต้อง
- [ ] ยืนยันว่าเปิด HTTPS (SSL) บนโดเมนบริษัท และเปิด HSTS เมื่อพร้อม
- [ ] ตรวจสอบว่าไม่มีไฟล์ซ่อน (`.DS_Store`) หรือ source map (`.map`) ถูกอัปโหลดขึ้นเซิร์ฟเวอร์
