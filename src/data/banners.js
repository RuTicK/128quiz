/**
 * การตั้งค่า Banner โฆษณาด้านบนสุด (Sticky ติดตามหน้าจอ, ขนาด 1920 × 200 px)
 *
 * ไฟล์รูปภาพอยู่ในโฟลเดอร์ `public/banners/`
 * หากต้องการเพิ่มลิงก์เมื่อคลิกที่แบนเนอร์ สามารถใส่ URL ในช่อง `linkUrl` ได้เลยครับ
 */

export const BANNERS = {
  top: {
    enabled: true,
    showPlaceholder: false,
    autoPlayMs: 5000,
    badgeText: '',
    bgColor: '#043e74',
    width: 1920,
    height: 200,
    alt: 'หลักสูตร DPO In Action พาลงมือทำจริงแบบ Step-by-Step ทั้ง ROPA และ DPIA',
    items: [
      {
        id: 'dpo-in-action',
        imageUrl: encodeURI('./banners/Dpo in action.png'),
        linkUrl: '',
        alt: 'หลักสูตร DPO In Action พาลงมือทำจริงแบบ Step-by-Step ทั้ง ROPA และ DPIA',
      },
    ],
  },
};
