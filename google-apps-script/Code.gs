/**
 * PDPA 128 Self-Assessment — Google Apps Script Webhook Connector (Security Hardened)
 *
 * มาตรการความปลอดภัยที่ติดตั้งไว้:
 * - ป้องกัน Spreadsheet Formula Injection (เติม ' นำหน้าค่าที่ขึ้นต้นด้วย =, +, -, @)
 * - จำกัดขนาด Payload สูงสุด 25 KB ป้องกันการโจมตีทำชีตเต็ม
 * - ตรวจสอบและกรอง rawAnswers ให้รับเฉพาะข้อ 1–128 และค่า 0 / 1 / 3 / "NA" เท่านั้น
 * - ป้องกันการส่งซ้ำถี่ (Duplicate submissionId lock 15 วินาทีผ่าน CacheService)
 * - ไม่เปิดเผยรายละเอียด Error ภายในออกไปยังฝั่ง Client
 *
 * วิธีอัปเดตบน Google Apps Script:
 * 1. คัดลอกโค้ดนี้ไปวางทับใน Apps Script แล้วกดบันทึก
 * 2. กด Deploy > Manage deployments > แก้ไข (ไอคอนดินสอ) > เลือก New version > กด Deploy
 */

var SUBMISSIONS_SHEET_NAME = 'Submissions';
var ANALYTICS_SHEET_NAME = 'Analytics_Summary';
var MAX_PAYLOAD_BYTES = 25000;
var MAX_TEXT_LENGTH = 300;
var ALLOWED_ANSWER_VALUES = { '0': true, '1': true, '3': true, 'NA': true };

var HEADERS = [
  'Submission_ID',
  'Timestamp',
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
    anaSheet.getRange('A1').setValue('สรุปสถิติผลการประเมินมาตรฐาน PDPA 128 ข้อ (อัปเดตอัตโนมัติ)').setFontWeight('bold').setFontSize(13);

    anaSheet.getRange('A3:B7').setValues([
      ['ตัวชี้วัดภาพรวม', 'ค่าสถิติ'],
      ['จำนวนผู้ทำแบบประเมินทั้งหมด (คน)', '=COUNTA(Submissions!A2:A)'],
      ['คะแนนเฉลี่ยรวมทุกกลุ่มธุรกิจ (%)', '=IFERROR(AVERAGE(Submissions!I2:I), 0)'],
      ['จำนวนผู้ผ่านเกณฑ์ Tier 1 (>=90% + ข้อกฎหมายครบ)', '=COUNTIF(Submissions!L2:L, "*ระดับสูงสุด*")'],
      ['จำนวนผู้ผ่านเกณฑ์ Tier 2 (80-89.99% + ข้อกฎหมายครบ)', '=COUNTIF(Submissions!L2:L, "*Compliance Certificate*")']
    ]);
    anaSheet.getRange('A3:B3').setFontWeight('bold').setBackground('#e2e8f0');
    anaSheet.getRange('B5').setNumberFormat('0.00%');

    anaSheet.getRange('A9').setValue('ค่าเฉลี่ยคะแนนรายกลุ่มธุรกิจ (QUERY อัตโนมัติ)').setFontWeight('bold');
    anaSheet.getRange('A10').setFormula(
      '=IFERROR(QUERY(Submissions!C2:I, "SELECT C, COUNT(C), AVG(I) WHERE C IS NOT NULL GROUP BY C ORDER BY AVG(I) DESC LABEL C \'ประเภทธุรกิจ\', COUNT(C) \'จำนวนผู้ตอบ\', AVG(I) \'คะแนนเฉลี่ย\'"), "ยังไม่มีข้อมูล")'
    );
    anaSheet.autoResizeColumns(1, 4);
  }
}

/**
 * Webhook Endpoint รับข้อมูล POST จาก WebApp
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return jsonResponse_({ status: 'error', message: 'Server busy, please retry' });
  }

  try {
    var rawBody = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
    if (!rawBody || rawBody.length > MAX_PAYLOAD_BYTES) {
      return jsonResponse_({ status: 'error', message: 'Invalid payload size' });
    }

    var data = JSON.parse(rawBody);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return jsonResponse_({ status: 'error', message: 'Invalid payload format' });
    }

    // ตรวจสอบข้อมูลจำเป็นพื้นฐาน
    if (!data.businessType || !data.orgSize) {
      return jsonResponse_({ status: 'error', message: 'Missing required fields' });
    }

    var submissionId = sanitizeCell_(data.submissionId || ('PDPA-' + Date.now()), 64);

    // ป้องกันการยิงซ้ำด้วย submissionId เดิมภายใน 15 วินาที
    var cache = CacheService.getScriptCache();
    var dedupKey = 'sub_' + submissionId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (cache.get(dedupKey)) {
      return jsonResponse_({ status: 'success', submissionId: submissionId, deduplicated: true });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName(SUBMISSIONS_SHEET_NAME);
    }

    // เพิ่มหัวคอลัมน์ TSIC_Category อัตโนมัติสำหรับชีตเดิมที่สร้างไว้ก่อนหน้า
    if (sheet.getLastRow() >= 1 && !sheet.getRange(1, 24).getValue()) {
      sheet.getRange(1, 24)
        .setValue('TSIC_Category')
        .setFontWeight('bold')
        .setBackground('#1e3a8a')
        .setFontColor('#ffffff');
    }

    var domainScores = data.domainScores && typeof data.domainScores === 'object' ? data.domainScores : {};
    var cleanAnswers = sanitizeAnswers_(data.rawAnswers);
    var numericPct = parsePercentageToDecimal_(data.percentage);

    var totalScore = clampInt_(data.totalScore, 0, 384);
    var maxPossibleScore = clampInt_(data.maxPossibleScore, 0, 384);
    var passMandatoryCount = clampInt_(data.passMandatoryCount, 0, 106);
    var unpassedMandatoryCount = clampInt_(data.mandatoryUnpassedCount, 0, 106);

    sheet.appendRow([
      submissionId,
      new Date(),
      sanitizeCell_(data.businessType, MAX_TEXT_LENGTH),
      sanitizeCell_(data.orgSize, MAX_TEXT_LENGTH),
      sanitizeCell_(data.jobLevel, MAX_TEXT_LENGTH),
      sanitizeCell_(data.department, MAX_TEXT_LENGTH),
      totalScore,
      maxPossibleScore,
      numericPct,
      passMandatoryCount,
      unpassedMandatoryCount,
      sanitizeCell_(data.certificationTier, MAX_TEXT_LENGTH),
      parseDomainScore_(domainScores['1']),
      parseDomainScore_(domainScores['2']),
      parseDomainScore_(domainScores['3']),
      parseDomainScore_(domainScores['4']),
      parseDomainScore_(domainScores['5']),
      parseDomainScore_(domainScores['6']),
      parseDomainScore_(domainScores['7']),
      parseDomainScore_(domainScores['8']),
      parseDomainScore_(domainScores['9']),
      parseDomainScore_(domainScores['10']),
      JSON.stringify(cleanAnswers),
      sanitizeCell_(data.tsicCategory, MAX_TEXT_LENGTH)
    ]);

    var lastRow = sheet.getLastRow();
    if (typeof numericPct === 'number') {
      sheet.getRange(lastRow, 9).setNumberFormat('0.00%');
    }
    sheet.getRange(lastRow, 13, 1, 10).setNumberFormat('0.00%');

    cache.put(dedupKey, '1', 15);

    return jsonResponse_({ status: 'success', submissionId: submissionId });
  } catch (error) {
    console.error('doPost error:', error);
    return jsonResponse_({ status: 'error', message: 'Invalid request' });
  } finally {
    lock.releaseLock();
  }
}

/**
 * ตรวจสอบสถานะการทำงานเมื่อเปิด URL ผ่าน Browser
 */
function doGet() {
  return jsonResponse_({ status: 'ok', service: 'PDPA 128 Assessment Webhook' });
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * ป้องกัน Spreadsheet Formula Injection และตัดความยาวข้อความ
 */
function sanitizeCell_(val, maxLen) {
  if (val === null || val === undefined) return '';
  var str = String(val).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (str.length > maxLen) {
    str = str.substring(0, maxLen);
  }
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

/**
 * กรองคำตอบให้รับเฉพาะเลขข้อ 1–128 และค่า 0, 1, 3, "NA" เท่านั้น
 */
function sanitizeAnswers_(raw) {
  var clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (var i = 1; i <= 128; i++) {
    var key = String(i);
    if (Object.prototype.hasOwnProperty.call(raw, key)) {
      var val = raw[key];
      var strVal = String(val);
      if (ALLOWED_ANSWER_VALUES[strVal]) {
        clean[key] = strVal === 'NA' ? 'NA' : Number(strVal);
      }
    }
  }
  return clean;
}

function clampInt_(val, min, max) {
  var n = parseInt(val, 10);
  if (isNaN(n)) return min;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

function parseDomainScore_(val) {
  if (val === 'ยังไม่ประเมิน') return 'ยังไม่ประเมิน';
  return parsePercentageToDecimal_(val);
}

function parsePercentageToDecimal_(val) {
  if (val === 'N/A' || val === null || val === undefined || val === '') return 'N/A';
  var num = parseFloat(String(val).replace('%', ''));
  if (isNaN(num) || num < 0 || num > 100) return 'N/A';
  return num > 1 ? num / 100 : num;
}
