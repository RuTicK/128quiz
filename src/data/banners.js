/**
 * การตั้งค่า Banner โฆษณาด้านบนสุดแบบ Slider (Sticky ติดตามหน้าจอ, ขนาด 1920 × 200 px)
 *
 * วิธีเพิ่มสไลด์แบนเนอร์เพิ่มเติม:
 * 1. นำไฟล์รูปภาพขนาด 1920 × 200 px ไปวางในโฟลเดอร์ `public/banners/`
 * 2. เพิ่มรายการใหม่เข้าไปใน array `items` ด้านล่าง (รองรับไม่จำกัดจำนวนสไลด์)
 *    - `imageUrl`: พาธไฟล์ เช่น encodeURI('./banners/banner-2.png')
 *    - `linkUrl`: (ไม่บังคับ) ลิงก์ปลายทางเมื่อคลิกแบนเนอร์
 *    - `bgColor`: (ไม่บังคับ) สีพื้นหลังด้านข้างสำหรับหน้าจอกว้างกว่า 1920px
 * 3. เมื่อมีตั้งแต่ 2 รูปขึ้นไป ระบบจะทำงานเป็น Slider เลื่อนอัตโนมัติ พร้อมปุ่มลูกศร จุดบอกตำแหน่ง และการปัดซ้าย-ขวาบนมือถือทันที
 */

export const BANNERS = {
  top: {
    enabled: true,
    autoPlayMs: 5000, // ความเร็วการเลื่อนอัตโนมัติ (มิลลิวินาที เช่น 5000 = 5 วินาที)
    bgColor: '#043e74', // สีพื้นหลังเริ่มต้น
    width: 1920,
    height: 200,
    alt: 'แบนเนอร์หลักสูตรและบริการ PDPA',
    items: [
      {
        id: 'dpo-in-action',
        imageUrl: encodeURI('./banners/Dpo in action.png'),
        linkUrl: '',
        bgColor: '#043e74',
        alt: 'หลักสูตร DPO In Action พาลงมือทำจริงแบบ Step-by-Step ทั้ง ROPA และ DPIA',
      },
      // ตัวอย่างการเพิ่มสไลด์ที่ 2 (เอาคอมเมนต์ออกเมื่อใส่ไฟล์ลงใน public/banners/ แล้ว):
      // {
      //   id: 'banner-2',
      //   imageUrl: encodeURI('./banners/ชื่อไฟล์รูปที่2.png'),
      //   linkUrl: 'https://your-link.com',
      //   bgColor: '#043e74',
      //   alt: 'คำอธิบายแบนเนอร์ที่ 2',
      // },
    ],
  },
};
