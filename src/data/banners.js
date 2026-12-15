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
    bgColor: '#0b1c5c',
    width: 1920,
    height: 200,
    alt: 'แบนเนอร์บริการและหลักสูตร PDPA จาก DBC Group / PDPA Thailand',
    items: [
      {
        id: 'pdpa-audit',
        linkKey: 'pdpa-audit',
        imageUrl: encodeURI('./banners/pmm_pdpathailand_dbcgroup_audit.png'),
        linkUrl: 'https://pdpathailand.info/audit-pmm',
        bgColor: '#0b1c5c',
        alt: 'PDPA Audit เปลี่ยนผลประเมิน PDPA ให้เป็นแผนพัฒนาองค์กร ตรวจสอบการปฏิบัติตาม PDPA อย่างรอบด้าน',
      },
      {
        id: 'pdpa-consult',
        linkKey: 'pdpa-consult',
        imageUrl: encodeURI('./banners/pmm_pdpathailand_dbcgroup_consult.png'),
        linkUrl: 'https://pdpathailand.info/consult-service-pmm',
        bgColor: '#516c8d',
        alt: 'PDPA & DPO Consultant เปลี่ยนความซับซ้อนของ PDPA ให้เป็นแนวทางปฏิบัติที่ชัดเจน รับคำปรึกษาจากผู้เชี่ยวชาญ',
      },
      {
        id: 'dpo-outsource',
        linkKey: 'dpo-outsource',
        imageUrl: encodeURI('./banners/pmm_pdpathailand_dbcgroup_dpooutsource.png'),
        linkUrl: 'https://pdpathailand.info/dpo-outsource-pmm',
        bgColor: '#0057a3',
        alt: 'DPO Outsource ยกระดับการดูแลข้อมูลส่วนบุคคลด้วยผู้เชี่ยวชาญด้าน PDPA ช่วยดูแลอย่างต่อเนื่อง',
      },
      {
        id: 'mini-dpac',
        linkKey: 'mini-dpac',
        imageUrl: encodeURI('./banners/pmm_pdpathailand_dbcgroup_minidpac.png'),
        linkUrl: 'https://pdpathailand.info/mini-dpac-pmm',
        bgColor: '#5b9bc3',
        alt: 'Mini DPAC ยกระดับ PDPA ในองค์กร เริ่มต้นที่ความรู้ของบุคลากร เสริมความเข้าใจและแนวทางปฏิบัติจริง',
      },
    ],
  },

  // แบนเนอร์ในเอกสาร PDF 3 ตำแหน่ง (บน / กลาง / ล่าง — เปลี่ยนรูปแต่ละจุดได้อิสระ)
  pdfTop: {
    enabled: true,
    bgColor: '#0b1c5c',
    width: 1920,
    height: 200,
    alt: 'PDPA Audit เปลี่ยนผลประเมิน PDPA ให้เป็นแผนพัฒนาองค์กร',
    items: [
      {
        id: 'pdf-top-audit',
        linkKey: 'pdpa-audit',
        imageUrl: encodeURI('./banners/pmm_pdpathailand_dbcgroup_audit.png'),
        linkUrl: 'https://pdpathailand.info/audit-pmm',
        bgColor: '#0b1c5c',
        alt: 'PDPA Audit เปลี่ยนผลประเมิน PDPA ให้เป็นแผนพัฒนาองค์กร ตรวจสอบการปฏิบัติตาม PDPA อย่างรอบด้าน',
      },
    ],
  },

  pdfMiddle: {
    enabled: true,
    bgColor: '#516c8d',
    width: 1920,
    height: 200,
    alt: 'PDPA & DPO Consultant เปลี่ยนความซับซ้อนของ PDPA ให้เป็นแนวทางปฏิบัติที่ชัดเจน',
    items: [
      {
        id: 'pdf-middle-consult',
        linkKey: 'pdpa-consult',
        imageUrl: encodeURI('./banners/pmm_pdpathailand_dbcgroup_consult.png'),
        linkUrl: 'https://pdpathailand.info/consult-service-pmm',
        bgColor: '#516c8d',
        alt: 'PDPA & DPO Consultant เปลี่ยนความซับซ้อนของ PDPA ให้เป็นแนวทางปฏิบัติที่ชัดเจน รับคำปรึกษาจากผู้เชี่ยวชาญ',
      },
    ],
  },

  pdfBottom: {
    enabled: true,
    bgColor: '#0057a3',
    width: 1920,
    height: 200,
    alt: 'DPO Outsource ยกระดับการดูแลข้อมูลส่วนบุคคลด้วยผู้เชี่ยวชาญด้าน PDPA',
    items: [
      {
        id: 'pdf-bottom-dpo-outsource',
        linkKey: 'dpo-outsource',
        imageUrl: encodeURI('./banners/pmm_pdpathailand_dbcgroup_dpooutsource.png'),
        linkUrl: 'https://pdpathailand.info/dpo-outsource-pmm',
        bgColor: '#0057a3',
        alt: 'DPO Outsource ยกระดับการดูแลข้อมูลส่วนบุคคลด้วยผู้เชี่ยวชาญด้าน PDPA ช่วยดูแลอย่างต่อเนื่อง',
      },
    ],
  },
};
