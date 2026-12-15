/**
 * Conditional Result Recommendations (Rank 1–4) & Service Directory CTA Data
 * - Option A logic (score-consistent):
 *   - maxScore <= 0 (ALL_NA): returns null
 *   - percentage < 80: Rank 1
 *   - (percentage >= 80 && mandatoryUnpassed > 0) || (percentage >= 90 && percentage < 100): Rank 3 (Priority)
 *   - percentage >= 80 && percentage < 90 && mandatoryUnpassed === 0: Rank 2
 *   - percentage >= 100 && mandatoryUnpassed === 0: Rank 4
 */

const DEFAULT_CTA_URLS = {
  consult: 'https://pdpathailand.info/consult-service-pmm',
  audit: 'https://pdpathailand.info/audit-pmm',
  dpoOutsource: 'https://pdpathailand.info/dpo-outsource-pmm',
  miniDpac: 'https://pdpathailand.info/mini-dpac-pmm',
  lineOfficial: 'https://line.me/R/ti/p/@pdpathailand',
};

function isSafeHttps(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!/^https:\/\/[^\s]+$/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function resolveCtaUrl(key) {
  const cfg = typeof window !== 'undefined' ? window.__APP_CONFIG__ : null;
  const bannerLinks = cfg?.BANNER_LINKS && typeof cfg.BANNER_LINKS === 'object' ? cfg.BANNER_LINKS : {};
  const socialLinks = cfg?.SOCIAL_LINKS && typeof cfg.SOCIAL_LINKS === 'object' ? cfg.SOCIAL_LINKS : {};

  let candidate = '';
  if (key === 'consult') candidate = bannerLinks['pdpa-consult'] || DEFAULT_CTA_URLS.consult;
  else if (key === 'audit') candidate = bannerLinks['pdpa-audit'] || DEFAULT_CTA_URLS.audit;
  else if (key === 'dpoOutsource') candidate = bannerLinks['dpo-outsource'] || DEFAULT_CTA_URLS.dpoOutsource;
  else if (key === 'miniDpac') candidate = bannerLinks['mini-dpac'] || DEFAULT_CTA_URLS.miniDpac;
  else if (key === 'lineOfficial') candidate = socialLinks.line || DEFAULT_CTA_URLS.lineOfficial;

  return isSafeHttps(candidate) ? candidate.trim() : DEFAULT_CTA_URLS[key] || '';
}

export function getResultRecommendation({ percentage, mandatoryUnpassed, maxScore }) {
  if (!maxScore || maxScore <= 0) {
    return null;
  }

  const pct = Number(percentage) || 0;
  const unpassed = Number(mandatoryUnpassed) || 0;

  if (pct < 80) {
    return {
      rank: 1,
      badge: 'คำแนะนำเพื่อเร่งยกระดับความพร้อม',
      tone: 'rose',
      message:
        'องค์กรของคุณยังมีประเด็นด้าน PDPA ที่ต้องเร่งพัฒนา ควรตรวจสอบช่องว่างที่พบและวางแนวทางแก้ไขอย่างเป็นระบบ เพื่อยกระดับการคุ้มครองข้อมูลส่วนบุคคลให้ครอบคลุมมากยิ่งขึ้น',
      ctas: [
        {
          id: 'rank1-consult',
          label: 'ปรึกษาผู้เชี่ยวชาญ',
          urlKey: 'consult',
          variant: 'primary',
        },
      ],
    };
  }

  if (unpassed > 0 || (pct >= 90 && pct < 100)) {
    return {
      rank: 3,
      badge:
        unpassed > 0
          ? 'คำแนะนำเร่งด่วน — ปิดช่องว่างข้อบังคับกฎหมาย'
          : 'คำแนะนำเพื่อยกระดับสู่มาตรฐานครบ 100%',
      tone: unpassed > 0 ? 'amber' : 'brand',
      message:
        'แม้องค์กรจะมีคะแนนประเมินอยู่ในระดับสูง แต่ยังมีประเด็นที่ต้องเร่งดำเนินการ โดยเฉพาะข้อบังคับทางกฎหมาย ควรตรวจสอบและปิดช่องว่างเพื่อยกระดับความพร้อมขององค์กร',
      ctas: [
        {
          id: 'rank3-audit',
          label: 'บริการ PDPA Audit',
          urlKey: 'audit',
          variant: 'primary',
        },
        {
          id: 'rank3-consult',
          label: 'ปรึกษาผู้เชี่ยวชาญ',
          urlKey: 'consult',
          variant: 'secondary',
        },
      ],
    };
  }

  if (pct >= 80 && pct < 90) {
    return {
      rank: 2,
      badge: 'คำแนะนำเพื่อปิดช่องว่างเพิ่มเติม',
      tone: 'blue',
      message:
        'แม้องค์กรจะมีความพร้อมในระดับหนึ่ง แต่ยังมีประเด็นที่ดำเนินการไม่ครบถ้วน ควรตรวจสอบช่องว่างและวางแนวทางปรับปรุงให้สอดคล้องกับข้อกำหนด PDPA',
      ctas: [
        {
          id: 'rank2-consult',
          label: 'ปรึกษาผู้เชี่ยวชาญ',
          urlKey: 'consult',
          variant: 'primary',
        },
      ],
    };
  }

  return {
    rank: 4,
    badge: 'ผ่านเกณฑ์มาตรฐาน PMM ครบถ้วน 100%',
    tone: 'emerald',
    message:
      'ยินดีด้วย! องค์กรของคุณผ่านเกณฑ์การประเมินตามมาตรฐาน PMM ครบถ้วน ควรมุ่งเน้นการรักษามาตรฐานและพัฒนาศักยภาพการดำเนินงานด้าน PDPA อย่างต่อเนื่อง',
    ctas: [
      {
        id: 'rank4-consult',
        label: 'ปรึกษาผู้เชี่ยวชาญ',
        urlKey: 'consult',
        variant: 'primary',
      },
    ],
  };
}

export const SERVICE_RECOMMENDATION_CARDS = [
  {
    id: 'service-consult',
    iconName: 'briefcase',
    title: 'ไม่รู้จะเริ่มต้นพัฒนา PDPA อย่างไร?',
    description:
      'เพิ่งเริ่มต้นและยังจับต้นชนปลายไม่ถูก รับคำปรึกษาเพื่อวางระบบ พัฒนาแนวทาง และกำหนดมาตรการคุ้มครองข้อมูลส่วนบุคคลให้เหมาะสมกับบริบทขององค์กร',
    ctaLabel: 'ปรึกษาผู้เชี่ยวชาญ',
    urlKey: 'consult',
    accent: 'brand',
  },
  {
    id: 'service-audit',
    iconName: 'clipboard',
    title: 'มีระบบ PDPA แล้ว แต่มั่นใจแค่ไหนว่าครอบคลุม?',
    description:
      'จัดทำเอกสารและระบบไว้แล้ว แต่อยากให้คนกลางช่วยตรวจเช็กความถูกต้อง ตรวจสอบการปฏิบัติตาม PDPA อย่างรอบด้าน เพื่อค้นหาช่องว่างและความเสี่ยงก่อนเกิดเหตุ',
    ctaLabel: 'ให้ผู้เชี่ยวชาญประเมินความพร้อม',
    urlKey: 'audit',
    accent: 'indigo',
  },
  {
    id: 'service-dpo',
    iconName: 'userCheck',
    title: 'ขาดผู้เชี่ยวชาญดูแล PDPA อย่างต่อเนื่อง?',
    description:
      'ดำเนินงานด้าน PDPA ด้วยผู้เชี่ยวชาญที่ช่วยให้คำแนะนำ ติดตาม และดูแลการปฏิบัติตามกฎหมาย เพื่อให้องค์กรดำเนินงานได้อย่างต่อเนื่องและลดภาระทีมภายใน',
    ctaLabel: 'บริการ DPO Outsource',
    urlKey: 'dpoOutsource',
    accent: 'sky',
  },
  {
    id: 'service-training',
    iconName: 'graduation',
    title: 'มีทีม PDPA แต่ยังขาดความพร้อมในการปฏิบัติงาน?',
    description:
      'เสริมความรู้และทักษะด้านการคุ้มครองข้อมูลส่วนบุคคลให้บุคลากร เข้าใจหลักการ PDPA และสามารถนำไปประยุกต์ใช้ในการทำงานประจำวันได้จริง',
    ctaLabel: 'ดูรายละเอียดหลักสูตร',
    urlKey: 'miniDpac',
    accent: 'emerald',
  },
];

export const LINE_CONTACT_CALLOUT = {
  title: 'ยังไม่แน่ใจว่าบริการใดเหมาะกับองค์กรของคุณ?',
  description:
    'ให้ผู้เชี่ยวชาญจาก DBC Group และ PDPA Thailand ช่วยวิเคราะห์ผลประเมิน PMM และแนะนำแนวทางการพัฒนาที่เหมาะสมกับองค์กรของคุณ',
  ctaLabel: 'ติดต่อเจ้าหน้าที่',
  ctaSubLabel: 'LINE Official (@pdpathailand)',
  urlKey: 'lineOfficial',
};
