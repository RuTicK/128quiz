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

## ขั้นตอนการติดตั้งขึ้น Domain จริงของบริษัท (Production Deployment)

### วิธีที่ 1: ผูก Custom Domain บน Vercel (แนะนำ — ฟรี SSL และอัปเดตอัตโนมัติจาก Git)
1. ไปที่โปรเจกต์ใน **Vercel Dashboard** > **Settings** > **Environment Variables**
   - เพิ่มตัวแปร `VITE_GAS_WEBHOOK_URL` = URL ของ Google Apps Script Web App (ลงท้ายด้วย `/exec`)
2. ไปที่ **Settings** > **Domains** > กด **Add** แล้วพิมพ์โดเมนบริษัท เช่น `pdpa-assessment.yourcompany.com`
3. นำค่า DNS ที่ Vercel แจ้ง (เช่น `CNAME` ชี้ไปยัง `cname.vercel-dns.com` สำหรับ Subdomain หรือ `A Record` `76.76.21.21` สำหรับ Root Domain) ไปตั้งค่าที่ผู้ให้บริการโดเมนของบริษัท
4. รอ DNS อัปเดตและ Vercel ออกใบรับรอง HTTPS (SSL) ให้อัตโนมัติ (ไฟล์ `vercel.json` ตั้งค่า Security Headers และ Cache-Control ไว้พร้อมแล้ว)

### วิธีที่ 2: อัปโหลดขึ้น Web Server / Hosting ของบริษัทเอง (cPanel, Nginx, Apache, IIS)
1. สร้างไฟล์ `.env` ใส่ค่า `VITE_GAS_WEBHOOK_URL=...` ให้เรียบร้อย
2. รันคำสั่ง Build เพื่อสร้างไฟล์ Static Production:
   ```bash
   npm run build
   ```
3. อัปโหลดไฟล์ทั้งหมดภายในโฟลเดอร์ **`dist/`** ขึ้น Web Server ของบริษัท (รองรับทั้ง Root Domain และ Subpath เนื่องจากตั้งค่า `base: './'`)

---

## Pre-Launch Checklist ก่อนเปิดใช้งานจริง
- [ ] อัปเดตโค้ดล่าสุดใน [`google-apps-script/Code.gs`](google-apps-script/Code.gs) บน Google Apps Script แล้ว Deploy เป็น **New version** (เพื่อให้บันทึกคอลัมน์ `TSIC_Category` ในคอลัมน์ X)
- [ ] ตั้งค่า `VITE_GAS_WEBHOOK_URL` ใน Environment Variables ของ Vercel (หรือ `.env` ก่อน `npm run build`) และ **Redeploy**
- [ ] ตรวจสอบรูปภาพและใส่ลิงก์ปลายทาง (`linkUrl`) ของแต่ละแบนเนอร์ใน [`src/data/banners.js`](src/data/banners.js) (โดยเฉพาะไฟล์ `Banner Ads - Website (1920 x 120 px).png`)
- [ ] ทดสอบทำแบบประเมินจนครบ 128 ข้อ 1 รอบ เพื่อยืนยันว่าข้อมูลเข้า Google Sheets ครบทุกคอลัมน์ และทดสอบปุ่มพิมพ์/บันทึก PDF ทั้งบนคอมพิวเตอร์และมือถือ
