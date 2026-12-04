/**
 * การตั้งค่าพื้นที่ Banner โฆษณาทั้ง 3 ตำแหน่ง (บนสุด, ล่างสุด, และในไฟล์ PDF)
 *
 * สถานะปัจจุบัน: โหมด DEMO แสดงกรอบพื้นที่และขนาดแนะนำแบบกว้างเต็มจอ (Full-Width)
 *
 * วิธีสลับกลับมาแสดงรูปแบนเนอร์จริง:
 * - นำรายการจาก `BASE_BANNERS` ด้านล่างไปใส่ใน `items: [...]` ของแต่ละตำแหน่ง
 *   เช่น `items: [BASE_BANNERS.dpac]` หรือหลายรายการเพื่อให้สลับอัตโนมัติ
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
  // 1. แบนเนอร์บนสุดของเว็บไซต์ — กว้างเต็มจอ (ไม่แสดงในไฟล์ PDF)
  top: {
    enabled: true,
    showPlaceholder: true,
    autoPlayMs: 5000,
    badgeText: '',
    alt: 'แบนเนอร์โฆษณาส่วนบน',
    placeholderTitle: 'DEMO — พื้นที่ลง Banner โฆษณา (บนสุด กว้างเต็มจอ)',
    recommendedSize: 'แนะนำขนาดเต็มจอ: Desktop 1920 × 120 px  |  Mobile 768 × 140 px',
    items: [],
  },

  // 2. แบนเนอร์ล่างสุดของเว็บไซต์ — กว้างเต็มจอ (ไม่แสดงในไฟล์ PDF)
  bottom: {
    enabled: true,
    showPlaceholder: true,
    autoPlayMs: 5500,
    badgeText: '',
    alt: 'แบนเนอร์โฆษณาส่วนล่าง',
    placeholderTitle: 'DEMO — พื้นที่ลง Banner โฆษณา (ล่างสุด กว้างเต็มจอ)',
    recommendedSize: 'แนะนำขนาดเต็มจอ: Desktop 1920 × 150 px  |  Mobile 768 × 160 px',
    items: [],
  },

  // 3. แบนเนอร์ภายในรายงานผลและไฟล์ PDF (แสดง 1 แบนเนอร์ กว้างเต็มความกว้างรายงาน/A4)
  pdf: {
    enabled: true,
    showPlaceholder: true,
    badgeText: '',
    sectionTitle: '',
    alt: 'แบนเนอร์ผู้สนับสนุนในรายงาน PDF',
    placeholderTitle: 'DEMO — พื้นที่ลง Banner โฆษณา (แสดงในรายงานผล & ไฟล์ PDF)',
    recommendedSize: 'แนะนำขนาดเต็มความกว้าง A4: 1200 × 200 px (อัตราส่วน 6:1)',
    items: [],
  },
};
