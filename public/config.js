// Runtime Configuration สำหรับ Server บริษัท
// สามารถแก้ไข URL ของ Google Apps Script Webhook ที่นี่ได้โดยตรงหลังวางไฟล์ dist/ บนเซิร์ฟเวอร์
// โดยไม่ต้องรัน npm run build ใหม่ (หากเว้นว่างไว้ ระบบจะใช้ค่า VITE_GAS_WEBHOOK_URL จากตอน Build แทน)
window.__APP_CONFIG__ = {
  GAS_WEBHOOK_URL: '',
};
