/**
 * การตั้งค่า Banner โฆษณาด้านบนสุดแบบ Slider (Sticky ติดตามหน้าจอ, ขนาด 1920 × 200 px)
 *
 * วิธีเพิ่ม/แก้ไขสไลด์แบนเนอร์:
 * 1. นำไฟล์รูปภาพขนาด 1920 × 200 px ไปวางในโฟลเดอร์ `public/banners/`
 * 2. เพิ่มหรือแก้ไขรายการใน array `items` ด้านล่าง
 *    - `imageUrl`: พาธไฟล์ เช่น encodeURI('./banners/ชื่อไฟล์.png')
 *    - `linkKey`: คีย์สำหรับตั้งลิงก์ใน `config.js` (`BANNER_LINKS`) เพื่อแก้ลิงก์บนเซิร์ฟเวอร์ได้ทันทีโดยไม่ต้อง build ใหม่
 *    - `linkUrl`: (ไม่บังคับ) ลิงก์ปลายทางเริ่มต้นเมื่อคลิกแบนเนอร์ (ต้องขึ้นต้นด้วย https://)
 *    - `bgColor`: (ไม่บังคับ) สีพื้นหลังด้านข้างสำหรับหน้าจอกว้างกว่า 1920px
 */

export const BANNERS = {
  top: {
    enabled: true,
    autoPlayMs: 5000,
    bgColor: '#043e74',
    width: 1920,
    height: 200,
    alt: 'แบนเนอร์หลักสูตรและบริการ PDPA',
    items: [
      {
        id: 'dpo-in-action',
        linkKey: 'dpo-in-action',
        imageUrl: encodeURI('./banners/Dpo in action.png'),
        linkUrl: '',
        bgColor: '#043e74',
        alt: 'หลักสูตร DPO In Action พาลงมือทำจริงแบบ Step-by-Step ทั้ง ROPA และ DPIA',
      },
      {
        id: 'pdpa-in-action',
        linkKey: 'pdpa-in-action',
        imageUrl: encodeURI('./banners/pdpa in action.png'),
        linkUrl: '',
        bgColor: '#5c95bc',
        alt: 'หลักสูตร PDPA In Action เรียนการเซ็ตระบบ PDPA ทั้งองค์กร ตั้งแต่ Workflow, Consent จนถึง Compliance Checklist',
      },
      {
        id: 'pdpa-audit',
        linkKey: 'pdpa-audit',
        imageUrl: encodeURI('./banners/Audit.png'),
        linkUrl: '',
        bgColor: '#0b1e69',
        alt: 'บริการ PDPA Audit ตรวจสอบระบบ PDPA ครบวงจร ตั้งแต่นโยบาย เอกสาร ไปจนถึงกระบวนการทำงานจริง',
      },
      {
        id: 'banner-ads-website',
        linkKey: 'banner-ads-website',
        imageUrl: encodeURI('./banners/Banner Ads - Website (1920 x 120 px).png'),
        linkUrl: '',
        bgColor: '#4ba3c1',
        alt: 'แบนเนอร์โฆษณาประชาสัมพันธ์',
      },
    ],
  },

  // แบนเนอร์ในเอกสาร PDF 3 ตำแหน่ง (บน / กลาง / ล่าง — เปลี่ยนรูปแต่ละจุดได้อิสระ)
  pdfTop: {
    enabled: true,
    bgColor: '#043e74',
    width: 1920,
    height: 200,
    alt: 'หลักสูตร DPO In Action พาลงมือทำจริงแบบ Step-by-Step ทั้ง ROPA และ DPIA',
    items: [
      {
        id: 'pdf-top-dpo',
        linkKey: 'dpo-in-action',
        imageUrl: encodeURI('./banners/Dpo in action.png'),
        linkUrl: '',
        bgColor: '#043e74',
        alt: 'หลักสูตร DPO In Action พาลงมือทำจริงแบบ Step-by-Step ทั้ง ROPA และ DPIA',
      },
    ],
  },

  pdfMiddle: {
    enabled: true,
    bgColor: '#0b1e69',
    width: 1920,
    height: 200,
    alt: 'บริการ PDPA Audit ตรวจสอบระบบ PDPA ครบวงจร',
    items: [
      {
        id: 'pdf-middle-audit',
        linkKey: 'pdpa-audit',
        imageUrl: encodeURI('./banners/Audit.png'),
        linkUrl: '',
        bgColor: '#0b1e69',
        alt: 'บริการ PDPA Audit ตรวจสอบระบบ PDPA ครบวงจร ตั้งแต่นโยบาย เอกสาร ไปจนถึงกระบวนการทำงานจริง',
      },
    ],
  },

  pdfBottom: {
    enabled: true,
    bgColor: '#5c95bc',
    width: 1920,
    height: 200,
    alt: 'หลักสูตร PDPA In Action เรียนการเซ็ตระบบ PDPA ทั้งองค์กร',
    items: [
      {
        id: 'pdf-bottom-pdpa',
        linkKey: 'pdpa-in-action',
        imageUrl: encodeURI('./banners/pdpa in action.png'),
        linkUrl: '',
        bgColor: '#5c95bc',
        alt: 'หลักสูตร PDPA In Action เรียนการเซ็ตระบบ PDPA ทั้งองค์กร ตั้งแต่ Workflow, Consent จนถึง Compliance Checklist',
      },
    ],
  },
};
