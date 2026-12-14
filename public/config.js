// Runtime Configuration สำหรับ Server บริษัท
// สามารถแก้ไขค่าเหล่านี้บนเซิร์ฟเวอร์ได้โดยตรงใน dist/config.js โดยไม่ต้องรัน npm run build ใหม่
window.__APP_CONFIG__ = {
  // URL ของ Google Apps Script Web App (ใช้รูปแบบสาธารณะ https://script.google.com/macros/s/.../exec)
  GAS_WEBHOOK_URL: '',

  // Cloudflare Turnstile Site Key (ป้องกันบอทยิงตรงเข้า Google Apps Script)
  TURNSTILE_SITE_KEY: '0x4AAAAAAGuhEdqTeai7iw8Q',

  // URL ประกาศความเป็นส่วนตัวของบริษัท (รองรับเฉพาะ https://... หรือพาธภายในเว็บ เช่น /privacy.html)
  PRIVACY_NOTICE_URL: 'https://dbcgroup.asia/privacy-notice-training-other-activities/',

  // ลิงก์ปลายทางของ Banner แต่ละอัน (ต้องขึ้นต้นด้วย https:// — แก้บนเซิร์ฟเวอร์ได้ทันทีโดยไม่ต้อง build ใหม่)
  // หากเว้นว่างไว้ แบนเนอร์นั้นจะแสดงเป็นรูปภาพปกติ (กดไม่ได้)
  BANNER_LINKS: {
    'dpo-in-action': '',       // Dpo in action.png (Top Slider + PDF ด้านบน)
    'pdpa-in-action': '',      // pdpa in action.png (Top Slider + PDF ด้านล่าง)
    'pdpa-audit': '',          // Audit.png (Top Slider + PDF ตรงกลาง)
    'banner-ads-website': '',  // Banner Ads - Website (1920 x 120 px).png (Top Slider)
  },
};
