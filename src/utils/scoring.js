/**
 * PDPA 128-Criteria Scoring Engine
 * Aligns strictly with PDPC (สคส.) 2569 Certification Standard:
 * - Conformity = 3 pts, Partial Conformity = 1 pt, Non-Conformity = 0 pts, N/A = excluded from numerator & denominator
 * - Mandatory items (106): Strict rule (default) requires Conformity or N/A on every mandatory item
 * - Certification Tiers:
 *   - Tier 1: Mandatory 100% passed AND overall score >= 90% -> PDPA Certificate & Certification Mark
 *   - Tier 2: Mandatory 100% passed AND overall score >= 80% -> PDPA Compliance Certificate
 *   - Fail: Missing any mandatory item OR overall score < 80%
 */

export function calculateAssessmentResults(domains, questions, answers) {
  const domainMap = {};
  for (const dom of domains) {
    domainMap[dom.id] = {
      ...dom,
      answered: 0,
      unanswered: 0,
      conformity: 0,
      partial: 0,
      nonConformity: 0,
      na: 0,
      score: 0,
      maxScore: 0,
      percentage: null,
      mandatoryUnpassed: 0,
      mandatoryTotal: dom.mandatoryCount,
    };
  }

  let totalAnswered = 0;
  let totalScore = 0;
  let maxPossibleScore = 0;
  let conformityCount = 0;
  let partialCount = 0;
  let nonConformityCount = 0;
  let naCount = 0;

  let mandatoryTotal = 0;
  let mandatoryPassed = 0; // Conformity or N/A
  let mandatoryUnpassed = 0; // Partial or Non-Conformity
  const unpassedMandatoryItems = [];
  const gapBestPracticeItems = [];

  for (const q of questions) {
    const domStat = domainMap[q.domainId];
    const val = answers[q.id];
    const hasAnswer = val !== undefined && val !== null && val !== '';

    if (q.isMandatory) {
      mandatoryTotal += 1;
    }

    if (!hasAnswer) {
      domStat.unanswered += 1;
      continue;
    }

    totalAnswered += 1;
    domStat.answered += 1;

    if (val === 'NA') {
      naCount += 1;
      domStat.na += 1;
      if (q.isMandatory) {
        mandatoryPassed += 1; // N/A does not count as non-compliance
      }
    } else if (val === 3) {
      conformityCount += 1;
      domStat.conformity += 1;
      totalScore += 3;
      maxPossibleScore += 3;
      domStat.score += 3;
      domStat.maxScore += 3;
      if (q.isMandatory) {
        mandatoryPassed += 1;
      }
    } else if (val === 1) {
      partialCount += 1;
      domStat.partial += 1;
      totalScore += 1;
      maxPossibleScore += 3;
      domStat.score += 1;
      domStat.maxScore += 3;
      if (q.isMandatory) {
        mandatoryUnpassed += 1;
        domStat.mandatoryUnpassed += 1;
        unpassedMandatoryItems.push({ ...q, answer: 1 });
      } else {
        gapBestPracticeItems.push({ ...q, answer: 1 });
      }
    } else if (val === 0) {
      nonConformityCount += 1;
      domStat.nonConformity += 1;
      maxPossibleScore += 3;
      domStat.maxScore += 3;
      if (q.isMandatory) {
        mandatoryUnpassed += 1;
        domStat.mandatoryUnpassed += 1;
        unpassedMandatoryItems.push({ ...q, answer: 0 });
      } else {
        gapBestPracticeItems.push({ ...q, answer: 0 });
      }
    }
  }

  const domainResults = domains.map((dom) => {
    const stat = domainMap[dom.id];
    const pct = stat.maxScore > 0 ? (stat.score / stat.maxScore) * 100 : null;
    return {
      ...stat,
      percentage: pct !== null ? Number(pct.toFixed(2)) : null,
      chartScore: pct !== null ? Number(pct.toFixed(1)) : 0,
    };
  });

  const totalQuestions = questions.length;
  const unansweredCount = totalQuestions - totalAnswered;
  const overallPercentage =
    maxPossibleScore > 0 ? Number(((totalScore / maxPossibleScore) * 100).toFixed(2)) : 0;

  let tierCode = 'INCOMPLETE';
  let tierTitle = 'ยังประเมินไม่ครบทุกข้อ';
  let tierSubtitle = `เหลือข้อที่ยังไม่ได้ตอบอีก ${unansweredCount} ข้อ`;
  let tierColor = 'slate';

  if (unansweredCount === 0) {
    if (maxPossibleScore === 0) {
      tierCode = 'ALL_NA';
      tierTitle = 'ไม่สามารถคำนวณคะแนนได้ (เลือก N/A ทุกข้อ)';
      tierSubtitle = 'กรุณาตรวจสอบคำตอบอย่างน้อย 1 ข้อที่เกี่ยวข้องกับองค์กร';
      tierColor = 'slate';
    } else if (mandatoryUnpassed > 0) {
      tierCode = 'FAIL_MANDATORY';
      tierTitle = 'ยังไม่ผ่านเกณฑ์การรับรอง (ขาดข้อบังคับกฎหมาย)';
      tierSubtitle = `ยังมีข้อที่กฎหมายกำหนดที่ปฏิบัติไม่ครบถ้วนหรือยังไม่ได้ปฏิบัติจำนวน ${mandatoryUnpassed} ข้อ (เกณฑ์ สคส. กำหนดให้ต้องผ่านข้อกฎหมายครบ 100%)`;
      tierColor = 'rose';
    } else if (overallPercentage >= 90) {
      tierCode = 'TIER_1';
      tierTitle = 'ผ่านเกณฑ์ระดับสูงสุด: PDPA Certificate และเครื่องหมายรับรอง';
      tierSubtitle = 'ปฏิบัติตามข้อที่กฎหมายกำหนดครบ 100% และได้คะแนนรวมตั้งแต่ร้อยละ 90 ขึ้นไป (Certification Mark)';
      tierColor = 'emerald';
    } else if (overallPercentage >= 80) {
      tierCode = 'TIER_2';
      tierTitle = 'ระดับผ่านการรับรอง: PDPA Compliance Certificate';
      tierSubtitle = 'ปฏิบัติตามข้อที่กฎหมายกำหนดครบ 100% และได้คะแนนรวมร้อยละ 80–89.99 (หากเพิ่มข้อแนวปฏิบัติที่ดีให้ถึง 90% จะได้รับเครื่องหมายรับรอง)';
      tierColor = 'blue';
    } else {
      tierCode = 'FAIL_SCORE';
      tierTitle = 'ยังไม่ผ่านเกณฑ์การรับรอง (คะแนนต่ำกว่า 80%)';
      tierSubtitle = 'คะแนนรวมต่ำกว่าเกณฑ์ขั้นต่ำร้อยละ 80 ควรวางแผนยกระดับในด้านที่ได้คะแนนน้อย';
      tierColor = 'amber';
    }
  }

  // Strengths & Priority Gaps (evaluated domains only)
  const scoredDomains = domainResults.filter((d) => d.percentage !== null);
  const sortedDesc = [...scoredDomains].sort((a, b) => b.percentage - a.percentage);
  const sortedAsc = [...scoredDomains].sort((a, b) => a.percentage - b.percentage);

  const strongestDomains = sortedDesc.slice(0, 3);
  const weakestDomains = sortedAsc.slice(0, 3);

  return {
    totalQuestions,
    totalAnswered,
    unansweredCount,
    completionRate: Number(((totalAnswered / totalQuestions) * 100).toFixed(1)),
    totalScore,
    maxPossibleScore,
    overallPercentage,
    counts: {
      conformity: conformityCount,
      partial: partialCount,
      nonConformity: nonConformityCount,
      na: naCount,
    },
    mandatory: {
      total: mandatoryTotal,
      passed: mandatoryPassed,
      unpassed: mandatoryUnpassed,
      unpassedItems: unpassedMandatoryItems,
    },
    gapBestPracticeItems,
    tier: {
      code: tierCode,
      title: tierTitle,
      subtitle: tierSubtitle,
      color: tierColor,
    },
    domainResults,
    strongestDomains,
    weakestDomains,
  };
}
