/**
 * PDPA 128 Self-Assessment — Google Apps Script Webhook Connector
 *
 * วิธีใช้งาน:
 * 1. สร้าง Google Sheet เปล่า 1 ไฟล์
 * 2. ไปที่เมนู ส่วนขยาย (Extensions) > Apps Script
 * 3. ลบโค้ดเดิมออกแล้ววางโค้ดนี้ทั้งหมด จากนั้นกดบันทึก
 * 4. เลือกฟังก์ชัน "setupSheets" ด้านบนแล้วกด "เรียกใช้ (Run)" 1 ครั้งเพื่อสร้างหัวตารางอัตโนมัติ
 * 5. กด "ทำให้ใช้งานได้ (Deploy)" > "การทำให้ใช้งานได้รายการใหม่ (New deployment)"
 *    - ประเภท: เว็บแอป (Web app)
 *    - ดำเนินการในชื่อ: ฉัน (Me)
 *    - ผู้ที่มีสิทธิ์เข้าถึง: ทุกคน (Anyone)
 * 6. คัดลอก Web App URL ไปใส่ในไฟล์ .env ที่ตัวแปร VITE_GAS_WEBHOOK_URL แล้วรัน npm run build
 */

var SUBMISSIONS_SHEET_NAME = 'Submissions';
var ANALYTICS_SHEET_NAME = 'Analytics_Summary';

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

  // 1. สร้างหรือตั้งค่าชีต Submissions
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

  // 2. สร้างชีต Analytics_Summary พร้อมสูตรสรุปอัตโนมัติ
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
  lock.tryLock(15000);

  try {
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

    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(rawBody);
    var domainScores = data.domainScores || {};

    // แปลง percentage จาก "89.06%" เป็นตัวเลขทศนิยม 0.8906 เพื่อให้สูตร AVERAGE/QUERY คำนวณได้ทันที
    var numericPct = parsePercentageToDecimal_(data.percentage);

    sheet.appendRow([
      data.submissionId || ('PDPA-' + Date.now()),
      new Date(),
      data.businessType || '',
      data.orgSize || '',
      data.jobLevel || '',
      data.department || '',
      Number(data.totalScore) || 0,
      Number(data.maxPossibleScore) || 0,
      numericPct,
      Number(data.passMandatoryCount) || 0,
      Number(data.mandatoryUnpassedCount) || 0,
      data.certificationTier || '',
      parsePercentageToDecimal_(domainScores['1']),
      parsePercentageToDecimal_(domainScores['2']),
      parsePercentageToDecimal_(domainScores['3']),
      parsePercentageToDecimal_(domainScores['4']),
      parsePercentageToDecimal_(domainScores['5']),
      parsePercentageToDecimal_(domainScores['6']),
      parsePercentageToDecimal_(domainScores['7']),
      parsePercentageToDecimal_(domainScores['8']),
      parsePercentageToDecimal_(domainScores['9']),
      parsePercentageToDecimal_(domainScores['10']),
      JSON.stringify(data.rawAnswers || {}),
      data.tsicCategory || ''
    ]);

    // จัดรูปแบบคอลัมน์ % ให้แสดงเป็นเปอร์เซ็นต์สวยงาม
    var lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 9).setNumberFormat('0.00%');
    sheet.getRange(lastRow, 13, 1, 10).setNumberFormat('0.00%');

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', submissionId: data.submissionId }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * ตรวจสอบสถานะการทำงานเมื่อเปิด URL ผ่าน Browser
 */
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', service: 'PDPA 128 Assessment Webhook' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function parsePercentageToDecimal_(val) {
  if (val === 'N/A' || val === null || val === undefined || val === '') return 'N/A';
  var num = parseFloat(String(val).replace('%', ''));
  if (isNaN(num)) return 'N/A';
  return num > 1 ? num / 100 : num;
}
