// Runtime Configuration สำหรับ Server บริษัท
// สามารถแก้ไขค่าเหล่านี้บนเซิร์ฟเวอร์ได้โดยตรงใน dist/config.js โดยไม่ต้องรัน npm run build ใหม่
window.__APP_CONFIG__ = {
  // URL ของ Google Apps Script Web App (ใช้รูปแบบสาธารณะ https://script.google.com/macros/s/.../exec)
  GAS_WEBHOOK_URL: '',

  // Cloudflare Turnstile Site Key (ป้องกันบอทยิงตรงเข้า Google Apps Script)
  TURNSTILE_SITE_KEY: '0x4AAAAAAGuhEdqTeai7iw8Q',

  // URL ประกาศความเป็นส่วนตัวของบริษัท (รองรับเฉพาะ https://... หรือพาธภายในเว็บ เช่น /privacy.html)
  PRIVACY_NOTICE_URL: 'https://dbcgroup.asia/privacy-notice-training-other-activities/',

  // ลิงก์ Google Form สำหรับให้ผู้ใช้ส่งข้อเสนอแนะในการปรับปรุงระบบ (ใช้พาธ /viewform เพื่อให้คนภายนอกกรอกได้)
  FEEDBACK_FORM_URL: 'https://docs.google.com/forms/d/1By-NR2U_Ztds04OHE6aU6sfzdHuxqI8vOpMWMsEM3FY/viewform',

  // เครื่องมือวิเคราะห์และการตลาด (โหลดเฉพาะเมื่อผู้ใช้กดยอมรับคุกกี้หมวดนั้นๆ ตามมาตรฐาน PDPA Opt-In 100%)
  // เว้นว่างไว้ก่อนได้ เมื่อมี ID แล้วค่อยนำมาใส่ใน dist/config.js บนเซิร์ฟเวอร์ได้เลยโดยไม่ต้อง build ใหม่
  ANALYTICS: {
    GA4_MEASUREMENT_ID: '', // เช่น 'G-XXXXXXXXXX' (หากใช้ GA4 Measurement ID โดยตรง)
    GTM_ID: 'GTM-TK8V77DT', // Google Tag Manager Container ID (ทำงานร่วมกับ Consent Mode v2)
    META_PIXEL_ID: '',      // เช่น '123456789012345' (หมวด Marketing)
  },

  // ลิงก์ปลายทางของ Banner แต่ละอัน (ต้องขึ้นต้นด้วย https:// — แก้บนเซิร์ฟเวอร์ได้ทันทีโดยไม่ต้อง build ใหม่)
  // หากเว้นว่างไว้ แบนเนอร์นั้นจะแสดงเป็นรูปภาพปกติ (กดไม่ได้)
  BANNER_LINKS: {
    'pdpa-audit': 'https://pdpathailand.info/audit-pmm',            // pmm_pdpathailand_dbcgroup_audit.png (Top Slider + PDF ด้านบน)
    'pdpa-consult': 'https://pdpathailand.info/consult-service-pmm', // pmm_pdpathailand_dbcgroup_consult.png (Top Slider + PDF ตรงกลาง)
    'dpo-outsource': 'https://pdpathailand.info/dpo-outsource-pmm',  // pmm_pdpathailand_dbcgroup_dpooutsource.png (Top Slider + PDF ด้านล่าง)
    'mini-dpac': 'https://pdpathailand.info/mini-dpac-pmm',          // pmm_pdpathailand_dbcgroup_minidpac.png (Top Slider)
  },

  // ลิงก์ช่องทางโซเชียลของ DBC Group (ต้องขึ้นต้นด้วย https://)
  SOCIAL_LINKS: {
    facebook: 'https://www.facebook.com/PDPAThailand',
    line: 'https://line.me/R/ti/p/@pdpathailand',
    website: 'https://dbcgroup.asia/',
  },
};
