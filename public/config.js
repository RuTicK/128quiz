// Runtime Configuration สำหรับ Server บริษัท
// สามารถแก้ไขค่าเหล่านี้บนเซิร์ฟเวอร์ได้โดยตรงใน dist/config.js โดยไม่ต้องรัน npm run build ใหม่
window.__APP_CONFIG__ = {
  // URL ของ Google Apps Script Web App (ลงท้ายด้วย /exec)
  GAS_WEBHOOK_URL: '',

  // Cloudflare Turnstile Site Key (ป้องกันบอทยิงตรงเข้า Google Apps Script)
  TURNSTILE_SITE_KEY: '0x4AAAAAAGuhEdqTeai7iw8Q',

  // URL ประกาศความเป็นส่วนตัวของบริษัท (รองรับเฉพาะ https://... หรือพาธภายในเว็บ เช่น /privacy.html)
  PRIVACY_NOTICE_URL: 'https://dbcgroup.asia/privacy-notice-training-other-activities/',
};
