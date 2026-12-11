/**
 * @OnlyCurrentDoc
 *
 * PDPA 128 Self-Assessment — Google Apps Script Webhook (Security Hardened)
 *
 * มาตรการความปลอดภัยตามรายงานตรวจสอบความปลอดภัย (SECURITY_REPORT.md):
 * - @OnlyCurrentDoc จำกัดสิทธิ์เข้าถึงเฉพาะสเปรดชีตไฟล์นี้เท่านั้น (L6)
 * - ตรวจ Cloudflare Turnstile token + hostname ฝั่งเซิร์ฟเวอร์ผ่าน Script Properties (H2)
 * - Rate Limit (30/นาที, 3,000/วัน), จำกัดขนาด body 16 KB, กันส่งซ้ำด้วย submissionId (H2, M2)
 * - ตรวจ Whitelist ข้อมูลบริบทองค์กร 5 ช่อง และกรอง rawAnswers เฉพาะข้อ 1–128 ค่า 3|1|0|"NA" (H1, M2)
 * - คำนวณคะแนนรวม คะแนนรายด้าน และ Certification Tier ใหม่ทั้งหมดฝั่งเซิร์ฟเวอร์ (M1)
 * - ป้องกัน Formula / CSV Injection ด้วย sanitizeCell_() + ฟังก์ชัน findSuspiciousCells() (H1)
 * - ลดความละเอียดเวลาเป็นวันที่ (yyyy-MM-dd) และซ่อนกลุ่มที่มีผู้ตอบน้อยกว่า 5 รายใน Analytics (10.3)
 * - คืนเฉพาะ error code มาตรฐาน ไม่เผยรายละเอียด error ภายใน (L1) และตรวจผล tryLock() (L2)
 *
 * การตั้งค่า Script Properties (Project Settings > Script Properties):
 * - TURNSTILE_SECRET   : Secret Key จาก Cloudflare Turnstile
 * - ALLOWED_HOSTNAMES  : โดเมนเว็บที่อนุญาต คั่นด้วยจุลภาค เช่น quiz.dbcgroup.asia,www.dbcgroup.asia
 * - TURNSTILE_DISABLED : ตั้งเป็น "true" เฉพาะช่วงทดสอบ (ต้องลบทิ้งก่อนเปิดใช้งานจริง!)
 */

var SUBMISSIONS_SHEET_NAME = 'Submissions';
var ANALYTICS_SHEET_NAME = 'Analytics_Summary';

var LIMITS = {
  MAX_BODY_BYTES: 16384,
  PER_MINUTE: 30,
  PER_DAY: 3000,
  DEDUPE_SECONDS: 60,
  MIN_GROUP_SIZE_REPORT: 5
};

var SUBMISSION_ID_REGEX = /^PDPA-\d{8}-[A-Z0-9]{4,16}$/;

var HEADERS = [
  'Submission_ID',
  'Date',
  'Business_Type',
  'Org_Size',
  'Job_Level',
  'Department',
  'Total_Score',
  'Max_Possible_Score',
  'Score_Percentage',
  'Pass_Mandatory_Count',
  'Unpassed_Mandatory_Count',
  'Certification_Tier',
  'Score_D1',
  'Score_D2',
  'Score_D3',
  'Score_D4',
  'Score_D5',
  'Score_D6',
  'Score_D7',
  'Score_D8',
  'Score_D9',
  'Score_D10',
  'Raw_Answers_JSON',
  'TSIC_Category'
];

// [domainId, isMandatory (1=ข้อที่กฎหมายกำหนด, 0=แนวปฏิบัติที่ดี)] สำหรับข้อที่ 1–128
var QUESTION_META = [
  [1,1],[1,1],[1,0],[1,1],[1,1],[1,1],[1,0],[1,1],[1,1],[1,1],[1,1],[1,1],[1,0],
  [2,1],[2,1],[2,1],[2,1],[2,1],[2,1],[2,1],[2,1],[2,1],[2,1],
  [3,1],[3,1],[3,0],[3,1],[3,1],[3,0],[3,1],
  [4,1],[4,1],[4,1],[4,1],[4,1],[4,1],[4,1],[4,0],[4,1],[4,1],[4,0],
  [5,1],[5,1],[5,1],[5,1],[5,1],[5,1],[5,1],[5,0],[5,0],[5,0],[5,0],
  [6,0],[6,1],[6,1],[6,1],[6,0],[6,1],[6,1],[6,1],[6,0],[6,1],[6,1],[6,1],[6,1],[6,1],[6,1],[6,1],[6,1],
  [7,1],[7,1],[7,1],[7,1],[7,0],[7,0],[7,0],[7,0],[7,1],[7,0],[7,1],[7,1],[7,1],[7,1],[7,1],[7,1],[7,1],[7,1],[7,1],
  [8,1],[8,1],[8,1],[8,1],[8,1],[8,0],[8,0],
  [9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],[9,1],
  [10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,1],[10,0],[10,1],[10,1]
];

// Whitelist ค่าบริบทองค์กร (ต้องตรงกับ src/data/demographics.js)
var REF = {
  businessTypes: [
    'สถาบันการเงิน ธนาคาร สินเชื่อ และธุรกิจประกันภัย',
    'ผู้ให้บริการโทรคมนาคม อินเทอร์เน็ต เครือข่าย และแพลตฟอร์มดิจิทัล / Cloud',
    'ธุรกิจที่มีระบบสมาชิก (Loyalty Program) ค้าปลีก และอีคอมเมิร์ซ',
    'ธุรกิจโฆษณาออนไลน์ สื่อ และวิเคราะห์พฤติกรรมผู้บริโภค',
    'ธุรกิจขนส่ง โลจิสติกส์ เดลิเวอรี่ และท่องเที่ยว/โรงแรม',
    'ธุรกิจรักษาความปลอดภัย (CCTV) และบริการจัดหางาน',
    'โรงพยาบาล คลินิก และบริการด้านสุขภาพ/การแพทย์',
    'สถานศึกษา สถาบันกวดวิชา และศูนย์ดูแลเด็ก/ผู้สูงอายุ',
    'ภาคการผลิตและอุตสาหกรรม',
    'ภาคบริการวิชาชีพ อสังหาริมทรัพย์ ก่อสร้าง และบริการทั่วไป',
    'หน่วยงานของรัฐ ส่วนราชการ รัฐวิสาหกิจ และองค์การมหาชน',
    'มูลนิธิ สมาคม องค์กรศาสนา และองค์กรไม่แสวงหากำไร',
    'สหกรณ์ วิสาหกิจชุมชน วิสาหกิจเพื่อสังคม และนิติบุคคลอาคารชุด/หมู่บ้านจัดสรร',
    'กิจการในครัวเรือน และผู้ประกอบการบุคคลธรรมดา (ฟรีแลนซ์/ร้านค้ารายย่อย)'
  ],
  tsicCategories: [
    'หมวด A: เกษตรกรรม การป่าไม้ และการประมง',
    'หมวด B: การทำเหมืองแร่และเหมืองหิน',
    'หมวด C: การผลิต (Manufacturing)',
    'หมวด D: ไฟฟ้า ก๊าซ ไอน้ำ และระบบปรับอากาศ',
    'หมวด E: การจัดหาน้ำ การจัดการและการบำบัดน้ำเสีย ของเสีย และสิ่งปฏิกูล',
    'หมวด F: การก่อสร้าง',
    'หมวด G: การขายส่งและการขายปลีก การซ่อมยานยนต์และจักรยานยนต์',
    'หมวด H: การขนส่งและสถานที่เก็บสินค้า',
    'หมวด I: ที่พักแรมและบริการด้านอาหาร',
    'หมวด J: ข้อมูลข่าวสารและการสื่อสาร',
    'หมวด K: กิจกรรมทางการเงินและการประกันภัย',
    'หมวด L: กิจกรรมอสังหาริมทรัพย์',
    'หมวด M: กิจกรรมทางวิชาชีพ วิทยาศาสตร์ และเทคนิค',
    'หมวด N: กิจกรรมการบริหารและการบริการสนับสนุน',
    'หมวด O: การบริหารราชการ การป้องกันประเทศ และการประกันสังคมภาคบังคับ',
    'หมวด P: การศึกษา',
    'หมวด Q: กิจกรรมด้านสุขภาพและงานสังคมสงเคราะห์',
    'หมวด R: ศิลปะ ความบันเทิง และนันทนาการ',
    'หมวด S: กิจกรรมบริการด้านอื่นๆ',
    'หมวด T: กิจกรรมการจ้างงานในครัวเรือนส่วนบุคคลและการผลิตเพื่อใช้ในครัวเรือน',
    'หมวด U: กิจกรรมขององค์การระหว่างประเทศและภาคีสมาชิก'
  ],
  orgSizes: [
    'วิสาหกิจรายย่อย (Micro SME): รายได้ไม่เกิน 1.8 ล้านบาท/ปี',
    'วิสาหกิจขนาดย่อม (Small SME): รายได้ไม่เกิน 50–100 ล้านบาท/ปี',
    'วิสาหกิจขนาดกลาง (Medium SME): รายได้เกิน 50–300 หรือ 100–500 ล้านบาท/ปี',
    'กิจการขนาดใหญ่ (Large): รายได้เกิน 300–500 ล้านบาท/ปี',
    'หน่วยงานภาครัฐ / องค์กรไม่แสวงหากำไร'
  ],
  departments: [
    'เทคโนโลยีสารสนเทศและความมั่นคงปลอดภัย (IT / Cybersecurity)',
    'กฎหมาย กำกับดูแล และบริหารความเสี่ยง (Legal / Compliance / Risk)',
    'ทรัพยากรบุคคลและธุรการ (HR / Admin)',
    'การตลาด การขาย และลูกค้าสัมพันธ์ (Marketing / Sales / CRM)',
    'ปฏิบัติการและบริการลูกค้า (Operations / Customer Service)',
    'บัญชี การเงิน และจัดซื้อ (Finance / Accounting / Procurement)',
    'ตรวจสอบภายใน (Internal Audit)',
    'ผู้บริหารองค์กร / กลยุทธ์ (Executive / Strategy)',
    'ฝ่ายงานอื่นๆ'
  ],
  jobLevels: [
    'ผู้บริหารระดับสูง (C-Level / กรรมการ / ผู้อำนวยการ)',
    'ผู้จัดการฝ่าย / หัวหน้าแผนก (Manager / Head)',
    'เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO / ทีม PDPA)',
    'หัวหน้างาน / ผู้เชี่ยวชาญ (Supervisor / Senior Specialist)',
    'เจ้าหน้าที่ปฏิบัติการ (Officer / Staff)',
    'ที่ปรึกษา / ผู้ตรวจสอบอิสระ (Consultant / Auditor)'
  ]
};

/**
 * รันฟังก์ชันนี้ 1 ครั้งเพื่อสร้างชีต Submissions และ Analytics_Summary พร้อมหัวตาราง
 */
function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var subSheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);
  if (!subSheet) {
    subSheet = ss.insertSheet(SUBMISSIONS_SHEET_NAME);
  }
  if (subSheet.getLastRow() === 0) {
    subSheet.appendRow(HEADERS);
    subSheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#1e3a8a')
      .setFontColor('#ffffff');
    subSheet.setFrozenRows(1);
  }

  var anaSheet = ss.getSheetByName(ANALYTICS_SHEET_NAME);
  if (!anaSheet) {
    anaSheet = ss.insertSheet(ANALYTICS_SHEET_NAME);
    anaSheet.getRange('A1')
      .setValue('สรุปสถิติผลการประเมินมาตรฐาน PDPA 128 ข้อ (ซ่อนกลุ่มที่มีผู้ตอบน้อยกว่า 5 รายเพื่อลดความเสี่ยงระบุตัวตน)')
      .setFontWeight('bold')
      .setFontSize(12);

    anaSheet.getRange('A3:B7').setValues([
      ['ตัวชี้วัดภาพรวม', 'ค่าสถิติ'],
      ['จำนวนผู้ทำแบบประเมินทั้งหมด (ครั้ง)', '=COUNTA(Submissions!A2:A)'],
      ['คะแนนเฉลี่ยรวมทุกกลุ่มธุรกิจ (%)', '=IFERROR(AVERAGE(Submissions!I2:I), 0)'],
      ['จำนวนผู้ผ่านเกณฑ์ Tier 1 (>=90% + ข้อกฎหมายครบ)', '=COUNTIF(Submissions!L2:L, "*ระดับสูงสุด*")'],
      ['จำนวนผู้ผ่านเกณฑ์ Tier 2 (80-89.99% + ข้อกฎหมายครบ)', '=COUNTIF(Submissions!L2:L, "*Compliance Certificate*")']
    ]);
    anaSheet.getRange('A3:B3').setFontWeight('bold').setBackground('#e2e8f0');
    anaSheet.getRange('B5').setNumberFormat('0.00%');

    anaSheet.getRange('A9')
      .setValue('ค่าเฉลี่ยคะแนนรายกลุ่มธุรกิจ (แสดงเฉพาะกลุ่มที่มีผู้ตอบ >= ' + LIMITS.MIN_GROUP_SIZE_REPORT + ' ราย)')
      .setFontWeight('bold');
    anaSheet.getRange('A10').setFormula(
      '=IFERROR(QUERY(QUERY(Submissions!C2:I, "SELECT C, COUNT(C), AVG(I) WHERE C IS NOT NULL GROUP BY C ORDER BY AVG(I) DESC"), "SELECT Col1, Col2, Col3 WHERE Col2 >= ' + LIMITS.MIN_GROUP_SIZE_REPORT + ' LABEL Col1 \'ประเภทธุรกิจ\', Col2 \'จำนวนผู้ตอบ\', Col3 \'คะแนนเฉลี่ย\'"), "ยังไม่มีกลุ่มที่มีผู้ตอบตั้งแต่ ' + LIMITS.MIN_GROUP_SIZE_REPORT + ' รายขึ้นไป")'
    );
    anaSheet.autoResizeColumns(1, 4);
  }
}

/**
 * สแกนชีต Submissions เพื่อตรวจหาเซลล์ที่น่าสงสัยว่าเป็นสูตร (Formula Injection)
 * รันจากเมนู Apps Script แล้วเปิดดูผลใน Execution log
 */
function findSuspiciousCells() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) {
    console.log('No submission rows found.');
    return [];
  }

  var numRows = sheet.getLastRow() - 1;
  var numCols = sheet.getLastColumn();
  var formulas = sheet.getRange(2, 1, numRows, numCols).getFormulas();
  var values = sheet.getRange(2, 1, numRows, numCols).getDisplayValues();
  var suspicious = [];

  for (var r = 0; r < numRows; r++) {
    for (var c = 0; c < numCols; c++) {
      var f = formulas[r][c];
      var v = values[r][c];
      if (f && f.length > 0) {
        suspicious.push({ row: r + 2, col: c + 1, reason: 'formula', content: f.substring(0, 120) });
      } else if (typeof v === 'string' && /^[=+\-@]/.test(v)) {
        suspicious.push({ row: r + 2, col: c + 1, reason: 'leading_operator', content: v.substring(0, 120) });
      }
    }
  }

  if (suspicious.length === 0) {
    console.log('CLEAN: No suspicious formula cells detected in Submissions.');
  } else {
    console.warn('SUSPICIOUS CELLS FOUND (' + suspicious.length + '):', JSON.stringify(suspicious));
  }
  return suspicious;
}

/**
 * Webhook Endpoint รับข้อมูล POST จาก WebApp
 */
function doPost(e) {
  // 1. ตรวจขนาด body ก่อนทำอย่างอื่น
  var rawBody = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
  if (!rawBody) {
    return jsonResponse_({ status: 'error', code: 'bad_request' });
  }
  if (rawBody.length > LIMITS.MAX_BODY_BYTES) {
    console.warn('payload_too_large:', rawBody.length);
    return jsonResponse_({ status: 'error', code: 'payload_too_large' });
  }

  var data;
  try {
    data = JSON.parse(rawBody);
  } catch (parseErr) {
    console.warn('bad_request: invalid JSON');
    return jsonResponse_({ status: 'error', code: 'bad_request' });
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return jsonResponse_({ status: 'error', code: 'bad_request' });
  }

  // 2. ตรวจ Cloudflare Turnstile ก่อนเข้าสู่ lock/sheet
  if (!verifyTurnstile_(data.turnstileToken)) {
    return jsonResponse_({ status: 'error', code: 'captcha_failed' });
  }

  // 3. ตรวจ Rate Limit (ต่อนาที และต่อวัน)
  if (!checkRateLimit_()) {
    return jsonResponse_({ status: 'error', code: 'rate_limited' });
  }

  // 4. ตรวจ Whitelist และ Validate โครงสร้างข้อมูลทั้งหมด
  var validated = validatePayload_(data);
  if (!validated.ok) {
    console.warn('invalid_payload:', validated.reason);
    return jsonResponse_({ status: 'error', code: 'invalid_payload' });
  }

  // 5. คำนวณคะแนน คะแนนรายด้าน และ Certification Tier ฝั่งเซิร์ฟเวอร์เท่านั้น (ไม่เชื่อค่าจาก client)
  var computed = computeScoresServerSide_(validated.answers);
  if (computed.completedDomainsCount === 0) {
    console.warn('invalid_payload: no completed domain');
    return jsonResponse_({ status: 'error', code: 'invalid_payload' });
  }

  // 6. กันส่งซ้ำด้วย submissionId + ล็อกการเขียนชีต
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    console.warn('busy: could not acquire ScriptLock');
    return jsonResponse_({ status: 'error', code: 'busy' });
  }

  try {
    var cache = CacheService.getScriptCache();
    var dedupKey = 'dedupe_' + validated.submissionId + '_' + computed.totalAnswered + '_' + computed.totalScore;
    if (cache.get(dedupKey)) {
      return jsonResponse_({ status: 'success', submissionId: validated.submissionId, deduplicated: true });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);
    }

    if (sheet.getLastRow() >= 1 && !sheet.getRange(1, 24).getValue()) {
      sheet.getRange(1, 24)
        .setValue('TSIC_Category')
        .setFontWeight('bold')
        .setBackground('#1e3a8a')
        .setFontColor('#ffffff');
    }

    // ลดความละเอียดเวลาเหลือแค่วันที่ (Asia/Bangkok) เพื่อลดโอกาสจับคู่ย้อนกลับกับ IP log
    var dateOnly = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd');

    sheet.appendRow([
      sanitizeCell_(validated.submissionId),
      sanitizeCell_(dateOnly),
      sanitizeCell_(validated.businessType),
      sanitizeCell_(validated.orgSize),
      sanitizeCell_(validated.jobLevel),
      sanitizeCell_(validated.department),
      computed.totalScore,
      computed.maxPossibleScore,
      computed.overallDecimal,
      computed.mandatoryPassed,
      computed.mandatoryUnpassed,
      sanitizeCell_(computed.tierTitle),
      computed.domainCells[1],
      computed.domainCells[2],
      computed.domainCells[3],
      computed.domainCells[4],
      computed.domainCells[5],
      computed.domainCells[6],
      computed.domainCells[7],
      computed.domainCells[8],
      computed.domainCells[9],
      computed.domainCells[10],
      sanitizeCell_(JSON.stringify(validated.answers)),
      sanitizeCell_(validated.tsicCategory)
    ]);

    var lastRow = sheet.getLastRow();
    if (typeof computed.overallDecimal === 'number') {
      sheet.getRange(lastRow, 9).setNumberFormat('0.00%');
    }
    sheet.getRange(lastRow, 13, 1, 10).setNumberFormat('0.00%');

    cache.put(dedupKey, '1', LIMITS.DEDUPE_SECONDS);

    return jsonResponse_({ status: 'success', submissionId: validated.submissionId });
  } catch (error) {
    console.error('doPost server_error:', error);
    return jsonResponse_({ status: 'error', code: 'server_error' });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Health check (write-only design — ไม่เปิดเผยข้อมูลใดๆ ในชีต)
 */
function doGet() {
  return jsonResponse_({ status: 'ok' });
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * ตรวจ Cloudflare Turnstile token ฝั่งเซิร์ฟเวอร์ (fail-closed)
 */
function verifyTurnstile_(token) {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('TURNSTILE_DISABLED') === 'true') {
    console.warn('WARNING: TURNSTILE_DISABLED is true (test mode only)');
    return true;
  }

  var secret = props.getProperty('TURNSTILE_SECRET');
  if (!secret) {
    console.error('captcha_failed: TURNSTILE_SECRET is not configured in Script Properties');
    return false;
  }

  if (typeof token !== 'string' || token.length < 10 || token.length > 2048) {
    console.warn('captcha_failed: missing or malformed token');
    return false;
  }

  try {
    var resp = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post',
      payload: {
        secret: secret,
        response: token
      },
      muteHttpExceptions: true
    });

    if (resp.getResponseCode() !== 200) {
      console.warn('captcha_failed: siteverify HTTP', resp.getResponseCode());
      return false;
    }

    var result = JSON.parse(resp.getContentText());
    if (!result || result.success !== true) {
      console.warn('captcha_failed: siteverify rejected', JSON.stringify(result && result['error-codes']));
      return false;
    }

    // ตรวจ hostname หากตั้งค่า ALLOWED_HOSTNAMES ไว้ใน Script Properties
    var allowedRaw = props.getProperty('ALLOWED_HOSTNAMES');
    if (allowedRaw && allowedRaw.trim()) {
      var allowed = allowedRaw.split(',').map(function (h) {
        return h.trim().toLowerCase();
      }).filter(Boolean);
      var actualHost = String(result.hostname || '').toLowerCase();
      if (allowed.indexOf(actualHost) === -1) {
        console.warn('captcha_failed: hostname mismatch:', actualHost);
        return false;
      }
    }

    return true;
  } catch (err) {
    console.error('captcha_failed: siteverify exception:', err);
    return false;
  }
}

/**
 * Rate Limit ระดับสคริปต์ (30/นาที และ 3,000/วัน)
 */
function checkRateLimit_() {
  var cache = CacheService.getScriptCache();
  var now = new Date();
  var minBucket = 'rl_m_' + Utilities.formatDate(now, 'UTC', 'yyyyMMddHHmm');
  var dayBucket = 'rl_d_' + Utilities.formatDate(now, 'UTC', 'yyyyMMdd');

  var minCount = parseInt(cache.get(minBucket) || '0', 10);
  var dayCount = parseInt(cache.get(dayBucket) || '0', 10);

  if (minCount >= LIMITS.PER_MINUTE || dayCount >= LIMITS.PER_DAY) {
    console.warn('rate_limited: min=' + minCount + ' day=' + dayCount);
    return false;
  }

  cache.put(minBucket, String(minCount + 1), 120);
  cache.put(dayBucket, String(dayCount + 1), 21600);
  return true;
}

/**
 * ตรวจสอบความถูกต้องของทุกฟิลด์กับ Whitelist (ปฏิเสธ __proto__, คีย์เกิน, ค่าผิดรูปแบบ)
 */
function validatePayload_(data) {
  if (typeof data.submissionId !== 'string' || !SUBMISSION_ID_REGEX.test(data.submissionId)) {
    return { ok: false, reason: 'bad_submissionId' };
  }

  if (REF.businessTypes.indexOf(data.businessType) === -1) {
    return { ok: false, reason: 'bad_businessType' };
  }
  if (REF.tsicCategories.indexOf(data.tsicCategory) === -1) {
    return { ok: false, reason: 'bad_tsicCategory' };
  }
  if (REF.orgSizes.indexOf(data.orgSize) === -1) {
    return { ok: false, reason: 'bad_orgSize' };
  }
  if (REF.departments.indexOf(data.department) === -1) {
    return { ok: false, reason: 'bad_department' };
  }
  if (REF.jobLevels.indexOf(data.jobLevel) === -1) {
    return { ok: false, reason: 'bad_jobLevel' };
  }

  var rawAnswers = data.rawAnswers;
  if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) {
    return { ok: false, reason: 'bad_rawAnswers_type' };
  }

  var keys = Object.keys(rawAnswers);
  if (keys.length === 0 || keys.length > 128) {
    return { ok: false, reason: 'bad_rawAnswers_length' };
  }

  var cleanAnswers = {};
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
      return { ok: false, reason: 'proto_pollution_attempt' };
    }
    if (!/^(?:[1-9]|[1-9]\d|1[01]\d|12[0-8])$/.test(k)) {
      return { ok: false, reason: 'invalid_question_key:' + k };
    }
    var v = rawAnswers[k];
    if (v === 3 || v === 1 || v === 0 || v === 'NA') {
      cleanAnswers[k] = v;
    } else {
      return { ok: false, reason: 'invalid_answer_value:' + k };
    }
  }

  return {
    ok: true,
    submissionId: data.submissionId,
    businessType: data.businessType,
    tsicCategory: data.tsicCategory,
    orgSize: data.orgSize,
    department: data.department,
    jobLevel: data.jobLevel,
    answers: cleanAnswers
  };
}

/**
 * คำนวณคะแนน คะแนนรายด้าน และระดับผลลัพธ์ใหม่ฝั่งเซิร์ฟเวอร์ (ตรรกะเดียวกับ src/utils/scoring.js)
 */
function computeScoresServerSide_(answers) {
  var domStats = {};
  for (var d = 1; d <= 10; d++) {
    domStats[d] = { total: 0, answered: 0, score: 0, maxScore: 0 };
  }

  var totalAnswered = 0;
  var totalScore = 0;
  var maxPossibleScore = 0;
  var mandatoryPassed = 0;
  var mandatoryUnpassed = 0;

  for (var idx = 0; idx < QUESTION_META.length; idx++) {
    var qId = String(idx + 1);
    var domainId = QUESTION_META[idx][0];
    var isMandatory = QUESTION_META[idx][1] === 1;
    var ds = domStats[domainId];
    ds.total += 1;

    if (!Object.prototype.hasOwnProperty.call(answers, qId)) {
      continue;
    }

    var val = answers[qId];
    totalAnswered += 1;
    ds.answered += 1;

    if (val === 'NA') {
      if (isMandatory) mandatoryPassed += 1;
    } else if (val === 3) {
      totalScore += 3;
      maxPossibleScore += 3;
      ds.score += 3;
      ds.maxScore += 3;
      if (isMandatory) mandatoryPassed += 1;
    } else if (val === 1) {
      totalScore += 1;
      maxPossibleScore += 3;
      ds.score += 1;
      ds.maxScore += 3;
      if (isMandatory) mandatoryUnpassed += 1;
    } else if (val === 0) {
      maxPossibleScore += 3;
      ds.maxScore += 3;
      if (isMandatory) mandatoryUnpassed += 1;
    }
  }

  var completedDomainsCount = 0;
  var domainCells = {};
  for (var domId = 1; domId <= 10; domId++) {
    var st = domStats[domId];
    if (st.answered === st.total) {
      completedDomainsCount += 1;
    }
    if (st.answered === 0) {
      domainCells[domId] = 'ยังไม่ประเมิน';
    } else if (st.maxScore === 0) {
      domainCells[domId] = 'N/A';
    } else {
      domainCells[domId] = Number(((st.score / st.maxScore)).toFixed(4));
    }
  }

  var isFull = totalAnswered === QUESTION_META.length;
  var overallPct = maxPossibleScore > 0 ? Number(((totalScore / maxPossibleScore) * 100).toFixed(2)) : 0;
  var overallDecimal = maxPossibleScore > 0 ? Number((totalScore / maxPossibleScore).toFixed(4)) : 'N/A';

  var tierTitle = 'ยังประเมินไม่ครบทุกข้อ';
  if (isFull) {
    if (maxPossibleScore === 0) {
      tierTitle = 'ไม่สามารถคำนวณคะแนนได้ (เลือก N/A ทุกข้อ)';
    } else if (mandatoryUnpassed > 0) {
      tierTitle = 'ยังไม่ผ่านเกณฑ์การรับรอง (ขาดข้อบังคับกฎหมาย)';
    } else if (overallPct >= 90) {
      tierTitle = 'ผ่านเกณฑ์ระดับสูงสุด: PDPA Certificate และเครื่องหมายรับรอง';
    } else if (overallPct >= 80) {
      tierTitle = 'ระดับผ่านการรับรอง: PDPA Compliance Certificate';
    } else {
      tierTitle = 'ยังไม่ผ่านเกณฑ์การรับรอง (คะแนนต่ำกว่า 80%)';
    }
  } else if (completedDomainsCount > 0) {
    tierTitle = 'ผลประเมินรายด้าน (ประเมินครบแล้ว ' + completedDomainsCount + ' จาก 10 ด้าน)';
  }

  return {
    totalAnswered: totalAnswered,
    completedDomainsCount: completedDomainsCount,
    totalScore: totalScore,
    maxPossibleScore: maxPossibleScore,
    overallPercentage: overallPct,
    overallDecimal: overallDecimal,
    mandatoryPassed: mandatoryPassed,
    mandatoryUnpassed: mandatoryUnpassed,
    tierTitle: tierTitle,
    domainCells: domainCells
  };
}

/**
 * ป้องกัน Formula / CSV Injection เติม ' นำหน้าข้อความที่ขึ้นต้นด้วย = + - @ tab CR
 */
function sanitizeCell_(val) {
  if (val === null || val === undefined) return '';
  var str = String(val).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}
