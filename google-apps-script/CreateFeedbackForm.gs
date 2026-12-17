/**
 * สคริปต์สร้าง Google Form สำหรับรับข้อเสนอแนะการปรับปรุงระบบ PDPA Self-Assessment (PMM) อัตโนมัติ
 * พร้อมสร้างไฟล์ Google Sheet เชื่อมเก็บคำตอบให้ทันที
 *
 * วิธีใช้งาน (ใช้เวลา 1 นาที):
 * 1. เปิด https://script.google.com/ (ด้วยบัญชี Google ของบริษัท) > กด "New project" (โปรเจกต์ใหม่)
 * 2. ลบโค้ดเดิมทั้งหมด แล้วคัดลอกโค้ดในไฟล์นี้ไปวางทั้งหมดและกดบันทึก (Ctrl + S)
 * 3. เลือกฟังก์ชัน "createPdpaFeedbackForm" ด้านบน แล้วกด "Run" (เรียกใช้) 1 ครั้ง
 * 4. กดอนุญาตสิทธิ์ (Review permissions > Allow)
 * 5. ดูผลลัพธ์ใน Execution Log ด้านล่าง — คัดลอก "Published Form URL" ไปใส่ใน
 *    FEEDBACK_FORM_URL ของไฟล์ dist/config.js (และ public/config.js) ได้เลยครับ!
 */

function createPdpaFeedbackForm() {
  var formTitle = 'แบบสอบถามข้อเสนอแนะเพื่อปรับปรุงระบบ PDPA Self-Assessment (PMM 2026)';
  var formDescription =
    'ขอขอบคุณที่ร่วมใช้งาน "แบบประเมินระดับความพร้อมขององค์กรด้านการคุ้มครองข้อมูลส่วนบุคคล ตามเกณฑ์ PMM ของ สคส. 2569"\n\n' +
    'ความคิดเห็นและข้อเสนอแนะของท่านจะถูกนำไปใช้เพื่อพัฒนาเนื้อหาคำถาม มาตราอ้างอิง และประสบการณ์การใช้งานให้ดียิ่งขึ้น\n' +
    '• แบบสอบถามนี้ไม่บังคับกรอกข้อมูลส่วนบุคคล (ชื่อ อีเมล หรือเบอร์โทรศัพท์)\n' +
    '• ศึกษารายละเอียดการคุ้มครองข้อมูลส่วนบุคคลได้ที่: https://dbcgroup.asia/privacy-notice-training-other-activities/';

  // 1. สร้าง Google Form
  var form = FormApp.create(formTitle);
  form.setDescription(formDescription);
  form.setCollectEmail(false);          // ไม่บังคับเก็บอีเมลอัตโนมัติ (ตามหลัก PDPA Data Minimization)
  form.setRequireLogin(false);          // เปิดให้ผู้ใช้งานทุกคนตอบได้โดยไม่ต้องล็อกอินบัญชีองค์กร
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    'ขอขอบคุณสำหรับข้อเสนอแนะของท่าน ทีมงาน DBC Group / PDPA Thailand ได้รับข้อมูลเรียบร้อยแล้ว และจะนำไปพัฒนาปรับปรุงระบบให้ดียิ่งขึ้นต่อไปครับ'
  );

  // 2. เพิ่มคำถามทีละข้อ
  // ข้อ 1: ความพึงพอใจโดยรวม
  form.addScaleItem()
    .setTitle('1. ความพึงพอใจโดยรวมในการใช้งานแบบประเมินนี้')
    .setBounds(1, 5)
    .setLabels('ควรปรับปรุงอย่างยิ่ง', 'พึงพอใจมากที่สุด')
    .setRequired(true);

  // ข้อ 2: ความชัดเจนของคำถามและเกณฑ์ให้คะแนน
  form.addScaleItem()
    .setTitle('2. ความชัดเจนของคำถาม มาตราอ้างอิง และแนวทางการให้คะแนน')
    .setBounds(1, 5)
    .setLabels('ยังไม่ชัดเจน', 'ชัดเจนมากที่สุด')
    .setRequired(true);

  // ข้อ 3: หัวข้อที่ต้องการเสนอแนะ (เลือกได้หลายข้อ)
  var topicItem = form.addCheckboxItem();
  topicItem
    .setTitle('3. หัวข้อที่ท่านต้องการเสนอแนะหรือแจ้งปรับปรุง (เลือกได้มากกว่า 1 ข้อ)')
    .setChoices([
      topicItem.createChoice('เนื้อหาคำถาม / มาตราอ้างอิงตาม พ.ร.บ. PDPA'),
      topicItem.createChoice('การคำนวณคะแนน กราฟ Radar Chart และรายงานสรุปผล'),
      topicItem.createChoice('การพิมพ์ / ดาวน์โหลดรายงานเป็นไฟล์ PDF'),
      topicItem.createChoice('ความสะดวกในการใช้งานบนคอมพิวเตอร์ / มือถือ'),
      topicItem.createChoice('เสนอแนะฟีเจอร์หรือหัวข้อเพิ่มเติมในอนาคต'),
      topicItem.createChoice('แจ้งข้อผิดพลาดของระบบ (Bug)')
    ])
    .showOtherOption(true)
    .setRequired(true);

  // ข้อ 4: รายละเอียดข้อเสนอแนะ
  form.addParagraphTextItem()
    .setTitle('4. รายละเอียดข้อเสนอแนะ หรือจุดที่ต้องการให้ปรับปรุง')
    .setHelpText('เช่น ระบุหมายเลขข้อ (ข้อ 1–128) ที่ต้องการให้ตรวจสอบเพิ่มเติม หรืออธิบายปัญหาที่พบ')
    .setRequired(false);

  // ข้อ 5: ความประสงค์ให้ติดต่อกลับ
  var contactChoice = form.addMultipleChoiceItem();
  contactChoice
    .setTitle('5. ท่านต้องการให้ทีมงาน DBC Group / PDPA Thailand ติดต่อกลับหรือไม่?')
    .setChoices([
      contactChoice.createChoice('ไม่ต้องติดต่อกลับ (ส่งข้อเสนอแนะเพื่อพัฒนาอย่างเดียว)'),
      contactChoice.createChoice('ต้องการให้ติดต่อกลับ (กรุณาระบุช่องทางติดต่อในข้อถัดไป)')
    ])
    .setRequired(false);

  // ข้อ 6: ช่องทางติดต่อกลับ (ไม่บังคับ)
  form.addTextItem()
    .setTitle('6. ช่องทางติดต่อกลับ (อีเมล / เบอร์โทรศัพท์ / LINE ID — ไม่บังคับ)')
    .setHelpText('กรอกเฉพาะกรณีที่ท่านต้องการให้ทีมงานติดต่อกลับเท่านั้น ข้อมูลจะใช้เพื่อการตอบกลับข้อเสนอแนะของท่านตามประกาศความเป็นส่วนตัวของบริษัท')
    .setRequired(false);

  // 3. สร้าง Google Sheet และผูกเป็นปลายทางเก็บคำตอบของฟอร์มนี้
  var ss = SpreadsheetApp.create('PDPA Self-Assessment — ข้อเสนอแนะจากผู้ใช้งาน (Responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  // 4. แสดงลิงก์ทั้งหมดใน Execution Log
  var publishedUrl = form.getPublishedUrl();
  var editUrl = form.getEditUrl();
  var sheetUrl = ss.getUrl();

  Logger.log('=======================================================');
  Logger.log('สร้าง Google Form เรียบร้อยแล้ว!');
  Logger.log('1) ลิงก์สำหรับนำไปใส่ใน FEEDBACK_FORM_URL (dist/config.js):');
  Logger.log(publishedUrl);
  Logger.log('-------------------------------------------------------');
  Logger.log('2) ลิงก์แก้ไขฟอร์ม (สำหรับทีมงาน):');
  Logger.log(editUrl);
  Logger.log('-------------------------------------------------------');
  Logger.log('3) ลิงก์ Google Sheet เก็บคำตอบ:');
  Logger.log(sheetUrl);
  Logger.log('=======================================================');

  return {
    publishedUrl: publishedUrl,
    editUrl: editUrl,
    sheetUrl: sheetUrl
  };
}
