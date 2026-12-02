/**
 * การตั้งค่าพื้นที่ Banner โฆษณาทั้ง 3 ตำแหน่ง
 *
 * วิธีใส่แบนเนอร์จริง:
 * 1. นำไฟล์รูปภาพ (.png, .jpg, .webp) ไปวางในโฟลเดอร์ `public/banners/`
 *    เช่น `public/banners/top.png`, `public/banners/bottom.png`, `public/banners/pdf.png`
 *    (หรือใช้ URL รูปภาพจากภายนอก เช่น https://... ก็ได้)
 * 2. นำพาธ `./banners/ชื่อไฟล์.png` มาใส่ในช่อง `imageUrl` ด้านล่าง
 * 3. หากต้องการให้คลิกแล้วเปิดลิงก์ ให้ใส่ URL ปลายทางใน `linkUrl`
 * 4. หากต้องการปิดไม่แสดงตำแหน่งใด ให้เปลี่ยน `enabled: false`
 * 5. หากยังไม่มีรูปภาพและต้องการซ่อนกรอบตัวอย่างชั่วคราว ให้เปลี่ยน `showPlaceholder: false`
 */

export const BANNERS = {
  // 1. แบนเนอร์บนสุดของเว็บไซต์ (ไม่แสดงในไฟล์ PDF)
  top: {
    enabled: true,
    showPlaceholder: true,
    imageUrl: '', // ตัวอย่าง: './banners/top-banner.png'
    mobileImageUrl: '', // ตัวอย่าง: './banners/top-banner-mobile.png' (เว้นว่างได้ จะใช้ imageUrl แทน)
    linkUrl: '', // ตัวอย่าง: 'https://your-company.com/promo'
    alt: 'แบนเนอร์โฆษณาส่วนบน',
    badgeText: 'พื้นที่โฆษณา',
    placeholderTitle: 'พื้นที่ลง Banner โฆษณา (บนสุด)',
    recommendedSize: 'Desktop: 1200 × 120 px  |  Mobile: 728 × 180 px',
  },

  // 2. แบนเนอร์ล่างสุดของเว็บไซต์ (ไม่แสดงในไฟล์ PDF)
  bottom: {
    enabled: true,
    showPlaceholder: true,
    imageUrl: '', // ตัวอย่าง: './banners/bottom-banner.png'
    mobileImageUrl: '',
    linkUrl: '',
    alt: 'แบนเนอร์โฆษณาส่วนล่าง',
    badgeText: 'พื้นที่โฆษณา',
    placeholderTitle: 'พื้นที่ลง Banner โฆษณา (ล่างสุด)',
    recommendedSize: 'Desktop: 1200 × 150 px  |  Mobile: 728 × 200 px',
  },

  // 3. แบนเนอร์ภายในรายงานผลและไฟล์ PDF (แสดงทั้งบนหน้าผลลัพธ์และเมื่อพิมพ์/Export PDF)
  pdf: {
    enabled: true,
    showPlaceholder: true,
    imageUrl: '', // ตัวอย่าง: './banners/pdf-banner.png'
    mobileImageUrl: '',
    linkUrl: '',
    alt: 'แบนเนอร์ผู้สนับสนุนในรายงาน PDF',
    badgeText: 'พื้นที่โฆษณา',
    placeholderTitle: 'พื้นที่ลง Banner โฆษณา (แสดงในรายงานผล & ไฟล์ PDF)',
    recommendedSize: 'แนะนำขนาดแนวนอนความละเอียดสูง: 1200 × 200 px (อัตราส่วน 6:1)',
  },
};
