/**
 * การตั้งค่าพื้นที่ Banner โฆษณาทั้ง 3 ตำแหน่ง (บนสุด, ล่างสุด, และในไฟล์ PDF)
 *
 * ไฟล์รูปภาพอยู่ในโฟลเดอร์ `public/banners/`
 * หากต้องการเพิ่มลิงก์เมื่อคลิกที่แต่ละแบนเนอร์ สามารถใส่ URL ในช่อง `linkUrl` ของแต่ละรายการได้เลยครับ
 */

const BASE_BANNERS = {
  dpac: {
    id: 'dpac',
    imageUrl: encodeURI('./banners/BANNER - หลักสูตร “ผู้ตรวจประเมินการคุ้มครองข้อมูลส่วนบุคคล” DPAC (2).png'),
    linkUrl: '',
    alt: 'หลักสูตรผู้ตรวจประเมินการคุ้มครองข้อมูลส่วนบุคคล Data Protection Auditor Certification (DPAC)',
  },
  dpoInAction: {
    id: 'dpo-in-action',
    imageUrl: encodeURI('./banners/Dpo in action (3).png'),
    linkUrl: '',
    alt: 'หลักสูตร DPO In Action พาลงมือทำจริงแบบ Step-by-Step ทั้ง ROPA และ DPIA',
  },
  eLearning: {
    id: 'e-learning',
    imageUrl: encodeURI('./banners/E-learning (7).png'),
    linkUrl: '',
    alt: 'PDPA & DPO E-Learning แพลตฟอร์มเรียนออนไลน์พร้อมระบบติดตามสำหรับ HR',
  },
  inHouse: {
    id: 'in-house',
    imageUrl: encodeURI('./banners/in house (3).png'),
    linkUrl: '',
    alt: 'PDPA & DPO Inhouse Training อบรมภายในองค์กรพร้อมเวิร์กชอปเข้มข้น',
  },
  audit: {
    id: 'audit',
    imageUrl: encodeURI('./banners/Audit (5).png'),
    linkUrl: '',
    alt: 'หลักสูตร AIDG & PDPA การกำกับดูแลข้อมูลปัญญาประดิษฐ์และการคุ้มครองข้อมูลส่วนบุคคล',
  },
};

export const BANNERS = {
  // 1. แบนเนอร์บนสุดของเว็บไซต์ (สลับแสดงอัตโนมัติทั้ง 5 แบนเนอร์, ซ่อนเมื่อพิมพ์ PDF)
  top: {
    enabled: true,
    showPlaceholder: false,
    autoPlayMs: 5000,
    badgeText: '',
    alt: 'แบนเนอร์หลักสูตรและบริการ PDPA ส่วนบน',
    items: [
      BASE_BANNERS.dpac,
      BASE_BANNERS.dpoInAction,
      BASE_BANNERS.eLearning,
      BASE_BANNERS.inHouse,
      BASE_BANNERS.audit,
    ],
  },

  // 2. แบนเนอร์ล่างสุดของเว็บไซต์ (เรียงลำดับสลับกับด้านบนเพื่อไม่ให้ซ้ำกันในเวลาเดียวกัน, ซ่อนเมื่อพิมพ์ PDF)
  bottom: {
    enabled: true,
    showPlaceholder: false,
    autoPlayMs: 5500,
    badgeText: '',
    alt: 'แบนเนอร์หลักสูตรและบริการ PDPA ส่วนล่าง',
    items: [
      BASE_BANNERS.eLearning,
      BASE_BANNERS.inHouse,
      BASE_BANNERS.audit,
      BASE_BANNERS.dpac,
      BASE_BANNERS.dpoInAction,
    ],
  },

  // 3. แบนเนอร์ภายในรายงานผลและไฟล์ PDF (แสดงครบทั้งหมดในหน้าสรุปผลและไฟล์ PDF)
  pdf: {
    enabled: true,
    showPlaceholder: false,
    badgeText: '',
    sectionTitle: 'หลักสูตรและบริการแนะนำสำหรับองค์กร',
    alt: 'แบนเนอร์หลักสูตรและบริการ PDPA ในรายงานผล PDF',
    items: [
      BASE_BANNERS.dpac,
      BASE_BANNERS.dpoInAction,
      BASE_BANNERS.eLearning,
      BASE_BANNERS.inHouse,
      BASE_BANNERS.audit,
    ],
  },
};
