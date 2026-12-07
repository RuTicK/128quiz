# PDPA 128 Self-Assessment WebApp

เว็บแอปพลิเคชันแบบประเมินความพร้อมมาตรฐานการคุ้มครองข้อมูลส่วนบุคคล (**128 ข้อ 10 ด้าน**) อ้างอิงประกาศสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (สคส.) พ.ศ. 2569

## คุณสมบัติหลัก
- **ไม่เก็บข้อมูลส่วนบุคคล (Zero PII):** ไม่ต้องสมัครสมาชิกหรือเข้าสู่ระบบ เก็บเฉพาะข้อมูลบริบทองค์กร 4 รายการ (ประเภทธุรกิจ, ขนาดองค์กร, ระดับตำแหน่ง, ฝ่าย/สายงาน) สำหรับวิเคราะห์สถิติภาพรวม
- **ระบบ Auto-Save (LocalStorage):** บันทึกคำตอบลงเบราว์เซอร์ทันทีที่คลิกเลือกทุกข้อ ปิดหน้าเว็บหรือรีเฟรชแล้วกลับมาทำต่อจากจุดเดิมได้ทันที
- **แบบประเมิน 10 ด้าน (Wizard Steps):** ครอบคลุมครบ 128 ข้อ (ข้อที่กฎหมายกำหนด 106 ข้อ + แนวปฏิบัติที่ดี 22 ข้อ) พร้อมแนวทางการให้คะแนนรายข้อ และตัวอย่างหลักฐานแบบกดเปิดดูได้
- **กลไกคำนวณคะแนนมาตรฐาน สคส.:** ตัดข้อ `N/A` ออกจากตัวหารอัตโนมัติ ตรวจสอบข้อบังคับกฎหมายครบ 100% และจำแนกระดับการรับรอง (Tier 1: Certification Mark >= 90%, Tier 2: Compliance Certificate 80–89.99%, ไม่ผ่านเกณฑ์)
- **รายงานผลและ Radar Chart 10 ด้าน:** แสดงกราฟใยแมงมุมเปรียบเทียบคะแนนรายด้านกับเกณฑ์ 90% สรุปจุดแข็ง-จุดอ่อน รายการข้อกฎหมายที่ต้องเร่งแก้ไข และรองรับการสั่งพิมพ์/บันทึกเป็น **PDF**
- **เชื่อมต่อฐานข้อมูล Google Sheets:** ส่งข้อมูลผ่าน Google Apps Script Webhook ไร้เซิร์ฟเวอร์
- **พื้นที่ Banner โฆษณา 3 ตำแหน่ง:** รองรับพื้นที่แบนเนอร์ส่วนบนสุด, ส่วนล่างสุด และภายในไฟล์รายงานผล PDF (ตั้งค่าได้ที่ [`src/data/banners.js`](src/data/banners.js))

---

## การตั้งค่าพื้นที่ Banner โฆษณา (บนสุด / ล่างสุด / ในไฟล์ PDF)

1. นำรูปภาพแบนเนอร์ (`.png`, `.jpg`, `.webp`) ไปวางในโฟลเดอร์ `public/banners/` (เช่น `top-banner.png`, `bottom-banner.png`, `pdf-banner.png`) หรือใช้ URL รูปภาพจากภายนอก
2. เปิดไฟล์ [`src/data/banners.js`](src/data/banners.js) แล้วกำหนดค่าใน 3 ตำแหน่ง (`top`, `bottom`, `pdf`):
   - `imageUrl`: พาธรูปภาพ เช่น `'./banners/top-banner.png'`
   - `mobileImageUrl`: *(ไม่บังคับ)* พาธรูปภาพขนาดมือถือ
   - `linkUrl`: *(ไม่บังคับ)* ลิงก์ปลายทางเมื่อคลิกแบนเนอร์
   - `enabled`: ตั้งเป็น `true` เพื่อเปิดใช้งาน หรือ `false` เพื่อปิด
   - `showPlaceholder`: ตั้งเป็น `true` เพื่อแสดงกรอบตำแหน่งตัวอย่างเมื่อยังไม่ใส่รูป หรือ `false` เพื่อซ่อนจนกว่าจะมีรูปจริง

---

## การรันในเครื่องเพื่อพัฒนา (Local Development)

```bash
npm install
npm run dev
```

---

## ขั้นตอนการเชื่อมต่อฐานข้อมูล Google Sheets (ใช้เวลา 3 นาที)

1. สร้าง **Google Sheet** เปล่าขึ้นมา 1 ไฟล์ใน Google Drive ของบริษัท
2. เปิดเมนู **ส่วนขยาย (Extensions) > Apps Script**
3. ลบโค้ดเดิมทั้งหมด แล้วคัดลอกโค้ดจากไฟล์ [`google-apps-script/Code.gs`](google-apps-script/Code.gs) ไปวางและกดบันทึก
4. ที่แถบด้านบน เลือกฟังก์ชัน **`setupSheets`** แล้วกด **เรียกใช้ (Run)** 1 ครั้ง (กดอนุญาตสิทธิ์การเข้าถึง Sheet ของคุณ)
   - ระบบจะสร้างแผ่นงาน **`Submissions`** (ตารางเก็บผล 23 คอลัมน์) และ **`Analytics_Summary`** (ตารางสรุปคะแนนเฉลี่ยรายกลุ่มธุรกิจอัตโนมัติ) ให้ทันที
5. กดปุ่ม **ทำให้ใช้งานได้ (Deploy) > การทำให้ใช้งานได้รายการใหม่ (New deployment)**
   - เลือกประเภท: **เว็บแอป (Web app)**
   - ดำเนินการในชื่อ: **ฉัน (Me)**
   - ผู้ที่มีสิทธิ์เข้าถึง: **ทุกคน (Anyone)**
   - กด **ทำให้ใช้งานได้ (Deploy)** แล้วคัดลอก **Web App URL** (ลงท้ายด้วย `/exec`)
6. สร้างไฟล์ `.env` ในโฟลเดอร์โปรเจกต์ (คัดลอกจาก `.env.example`) แล้วใส่ URL ที่ได้:
   ```env
   VITE_GAS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```

---

## ขั้นตอนการติดตั้งขึ้น Server และ Domain ของบริษัท (Self-Hosted Production)

เว็บแอปพลิเคชันนี้เป็น **Static Web App** (HTML/CSS/JS) จึงไม่ต้องรัน Node.js หรือติดตั้งฐานข้อมูลบนเซิร์ฟเวอร์บริษัท สามารถวางไฟล์ในโฟลเดอร์ `dist/` บน Web Server ที่มีอยู่ได้ทันทีครับ

### 1. Build ไฟล์สำหรับขึ้น Production
```bash
npm install
npm run build
```
ไฟล์พร้อมใช้งานทั้งหมดจะถูกสร้างไว้ในโฟลเดอร์ **`dist/`** (รวมไฟล์ `.htaccess`, `config.js`, `favicon.svg`, `robots.txt` และรูปใน `banners/` ครบถ้วน)

### 2. กำหนดค่า Google Sheets Webhook (เลือกทำได้ 2 วิธี)
- **วิธีที่ A (แนะนำสำหรับ Server บริษัท — แก้บนเซิร์ฟเวอร์ได้ทันทีไม่ต้อง Build ใหม่):**
  เปิดไฟล์ `dist/config.js` แล้วใส่ Web App URL ลงท้ายด้วย `/exec`:
  ```js
  window.__APP_CONFIG__ = {
    GAS_WEBHOOK_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  };
  ```
- **วิธีที่ B (ฝังตอน Build):** สร้างไฟล์ `.env` ใส่ `VITE_GAS_WEBHOOK_URL=...` ก่อนรัน `npm run build`

### 3. นำไฟล์ใน `dist/` ไปวางบน Server ของบริษัท
- **Apache / cPanel / Shared Hosting:** อัปโหลดไฟล์ทั้งหมดใน `dist/` (รวมไฟล์ซ่อน `.htaccess`) เข้า `public_html/` หรือโฟลเดอร์ย่อยที่ผูกกับโดเมนบริษัทได้เลย
- **Nginx (Linux Server):** คัดลอกไฟล์ใน `dist/` ไปวางที่ `/var/www/pdpa-128-quiz` แล้วใช้ตัวอย่างการตั้งค่าจาก [`deploy/nginx.conf.example`](deploy/nginx.conf.example)
- **Windows Server (IIS):** คัดลอกไฟล์ใน `dist/` ไปยังโฟลเดอร์เว็บไซต์บน IIS และคัดลอก [`deploy/web.config.example`](deploy/web.config.example) ไปวางเป็น `web.config`

> **หมายเหตุ:** แนะนำให้เปิดใช้งาน **HTTPS (SSL)** บนโดเมนบริษัท เพื่อให้เบราว์เซอร์ทำงานร่วมกับ Google Apps Script Webhook และระบบบันทึกผลได้อย่างปลอดภัย

---

## Pre-Launch Checklist ก่อนเปิดใช้งานจริงบนโดเมนบริษัท
- [ ] อัปเดตโค้ดล่าสุดใน [`google-apps-script/Code.gs`](google-apps-script/Code.gs) บน Google Apps Script แล้ว Deploy เป็น **New version** (สิทธิ์ `Anyone`) เพื่อให้บันทึกคอลัมน์ `TSIC_Category` (คอลัมน์ X)
- [ ] ใส่ URL ลงท้ายด้วย `/exec` ใน `dist/config.js` (หรือใน `.env` ก่อน `npm run build`)
- [ ] ตรวจสอบรูปภาพและใส่ลิงก์ปลายทาง (`linkUrl`) ของแต่ละแบนเนอร์ใน [`src/data/banners.js`](src/data/banners.js) (โดยเฉพาะไฟล์ `Banner Ads - Website (1920 x 120 px).png`)
- [ ] ทดสอบเปิดเว็บผ่านโดเมนบริษัทจริงทั้งบนคอมพิวเตอร์และมือถือ ทำครบ 128 ข้อ 1 รอบ เพื่อยืนยันว่าข้อมูลเข้า Google Sheets ครบทุกคอลัมน์ และทดสอบการพิมพ์/บันทึก PDF ครับ
