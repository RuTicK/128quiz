/**
 * PDPA 128-Criteria Scoring Engine
 * Supports BOTH:
 * 1. Per-Domain Evaluation (instant results as soon as any single domain is completed)
 * 2. Full 128-Criteria Evaluation (strict PDPC 2569 Certification Standard):
 *    - Conformity = 3 pts, Partial Conformity = 1 pt, Non-Conformity = 0 pts, N/A = excluded from numerator & denominator
 *    - Mandatory items (106): Strict rule requires Conformity or N/A on every mandatory item
 *    - Certification Tiers (Full 128):
 *      - Tier 1: Mandatory 100% passed AND overall score >= 90% -> PDPA Certificate & Certification Mark
 *      - Tier 2: Mandatory 100% passed AND overall score >= 80% -> PDPA Compliance Certificate
 *      - Fail: Missing any mandatory item OR overall score < 80%
 */

/**
 * Sort actionable gap items by risk priority:
 * 1. Non-Conformity (answer === 0) before Partial Conformity (answer === 1)
 * 2. Mandatory Legal items (isMandatory === true) before Best Practice items
 * 3. Question ID ascending
 */
export function sortGapsByRisk(items) {
  return [...items].sort((a, b) => {
    const statusDiff = (a.answer === 0 ? 0 : 1) - (b.answer === 0 ? 0 : 1);
    if (statusDiff !== 0) return statusDiff;
    const mandatoryDiff = (a.isMandatory ? 0 : 1) - (b.isMandatory ? 0 : 1);
    if (mandatoryDiff !== 0) return mandatoryDiff;
    return a.id - b.id;
  });
}

function evaluateDomainTier(stat, percentage) {
  if (stat.unanswered > 0) {
    return {
      code: 'INCOMPLETE',
      title: `ยังประเมินไม่ครบในด้านที่ ${stat.id}`,
      subtitle: `ตอบแล้ว ${stat.answered} จาก ${stat.questionCount} ข้อ (เหลือ ${stat.unanswered} ข้อ)`,
      color: 'slate',
    };
  }
  if (stat.maxScore === 0) {
    return {
      code: 'ALL_NA',
      title: 'ทุกข้อในด้านนี้ไม่เกี่ยวข้องกับองค์กร (N/A)',
      subtitle: 'ไม่มีข้อที่นำมาคำนวณคะแนนในด้านนี้',
      color: 'slate',
    };
  }
  if (stat.mandatoryUnpassed > 0) {
    return {
      code: 'FAIL_MANDATORY',
      title: `ยังไม่ผ่านเกณฑ์ด้านที่ ${stat.id} (ขาดข้อบังคับกฎหมาย ${stat.mandatoryUnpassed} ข้อ)`,
      subtitle: `ด้านนี้มีข้อที่กฎหมายกำหนดที่ปฏิบัติไม่ครบถ้วนหรือยังไม่ได้ปฏิบัติจำนวน ${stat.mandatoryUnpassed} ข้อ`,
      color: 'rose',
    };
  }
  if (percentage >= 90) {
    return {
      code: 'TIER_1',
      title: `ผ่านเกณฑ์ระดับสูงในด้านที่ ${stat.id} (≥ 90% และผ่านข้อกฎหมายครบ)`,
      subtitle: 'ปฏิบัติตามข้อบังคับกฎหมายครบทุกข้อในด้านนี้ พร้อมแนวปฏิบัติที่ดีระดับมาตรฐานสูง',
      color: 'emerald',
    };
  }
  if (percentage >= 80) {
    return {
      code: 'TIER_2',
      title: `ผ่านเกณฑ์มาตรฐานในด้านที่ ${stat.id} (80–89.99% และผ่านข้อกฎหมายครบ)`,
      subtitle: 'ปฏิบัติตามข้อบังคับกฎหมายครบทุกข้อในด้านนี้ สามารถเพิ่มแนวปฏิบัติที่ดีเพื่อให้ถึงเกณฑ์ 90%',
      color: 'blue',
    };
  }
  return {
    code: 'FAIL_SCORE',
    title: `คะแนนด้านที่ ${stat.id} ยังต่ำกว่าเกณฑ์ 80%`,
    subtitle: 'ควรวางแผนยกระดับมาตรการและหลักฐานในด้านนี้เพิ่มเติม',
    color: 'amber',
  };
}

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
      mandatoryPassed: 0,
      mandatoryUnpassed: 0,
      mandatoryTotal: dom.mandatoryCount,
      unpassedMandatoryItems: [],
      gapBestPracticeItems: [],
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
  let mandatoryEvaluated = 0;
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
    if (q.isMandatory) {
      mandatoryEvaluated += 1;
    }

    if (val === 'NA') {
      naCount += 1;
      domStat.na += 1;
      if (q.isMandatory) {
        mandatoryPassed += 1;
        domStat.mandatoryPassed += 1;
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
        domStat.mandatoryPassed += 1;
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
        const gapItem = { ...q, answer: 1 };
        unpassedMandatoryItems.push(gapItem);
        domStat.unpassedMandatoryItems.push(gapItem);
      } else {
        const bpItem = { ...q, answer: 1 };
        gapBestPracticeItems.push(bpItem);
        domStat.gapBestPracticeItems.push(bpItem);
      }
    } else if (val === 0) {
      nonConformityCount += 1;
      domStat.nonConformity += 1;
      maxPossibleScore += 3;
      domStat.maxScore += 3;
      if (q.isMandatory) {
        mandatoryUnpassed += 1;
        domStat.mandatoryUnpassed += 1;
        const gapItem = { ...q, answer: 0 };
        unpassedMandatoryItems.push(gapItem);
        domStat.unpassedMandatoryItems.push(gapItem);
      } else {
        const bpItem = { ...q, answer: 0 };
        gapBestPracticeItems.push(bpItem);
        domStat.gapBestPracticeItems.push(bpItem);
      }
    }
  }

  const domainResults = domains.map((dom) => {
    const stat = domainMap[dom.id];
    const pct = stat.maxScore > 0 ? Number(((stat.score / stat.maxScore) * 100).toFixed(2)) : null;
    const isComplete = stat.unanswered === 0;
    const hasAnyAnswer = stat.answered > 0;
    const sortedMandatory = sortGapsByRisk(stat.unpassedMandatoryItems);
    const sortedBestPractice = sortGapsByRisk(stat.gapBestPracticeItems);
    const allGapItems = sortGapsByRisk([
      ...stat.unpassedMandatoryItems,
      ...stat.gapBestPracticeItems,
    ]);
    return {
      ...stat,
      unpassedMandatoryItems: sortedMandatory,
      gapBestPracticeItems: sortedBestPractice,
      allGapItems,
      isComplete,
      hasAnyAnswer,
      percentage: pct,
      chartScore: pct !== null ? Number(pct.toFixed(1)) : 0,
      tier: evaluateDomainTier(stat, pct ?? 0),
    };
  });

  const completedDomains = domainResults.filter((d) => d.isComplete);
  const completedDomainsCount = completedDomains.length;
  const evaluatedDomains = domainResults.filter((d) => d.hasAnyAnswer);

  const totalQuestions = questions.length;
  const unansweredCount = totalQuestions - totalAnswered;
  const isFullAssessment = unansweredCount === 0;
  const overallPercentage =
    maxPossibleScore > 0 ? Number(((totalScore / maxPossibleScore) * 100).toFixed(2)) : 0;

  let tierCode = 'INCOMPLETE';
  let tierTitle = 'ยังประเมินไม่ครบทุกข้อ';
  let tierSubtitle = `เหลือข้อที่ยังไม่ได้ตอบอีก ${unansweredCount} ข้อ`;
  let tierColor = 'slate';

  if (isFullAssessment) {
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
      tierSubtitle =
        'ปฏิบัติตามข้อที่กฎหมายกำหนดครบ 100% และได้คะแนนรวมตั้งแต่ร้อยละ 90 ขึ้นไป (Certification Mark)';
      tierColor = 'emerald';
    } else if (overallPercentage >= 80) {
      tierCode = 'TIER_2';
      tierTitle = 'ระดับผ่านการรับรอง: PDPA Compliance Certificate';
      tierSubtitle =
        'ปฏิบัติตามข้อที่กฎหมายกำหนดครบ 100% และได้คะแนนรวมร้อยละ 80–89.99 (หากเพิ่มข้อแนวปฏิบัติที่ดีให้ถึง 90% จะได้รับเครื่องหมายรับรอง)';
      tierColor = 'blue';
    } else {
      tierCode = 'FAIL_SCORE';
      tierTitle = 'ยังไม่ผ่านเกณฑ์การรับรอง (คะแนนต่ำกว่า 80%)';
      tierSubtitle = 'คะแนนรวมต่ำกว่าเกณฑ์ขั้นต่ำร้อยละ 80 ควรวางแผนยกระดับในด้านที่ได้คะแนนน้อย';
      tierColor = 'amber';
    }
  } else if (completedDomainsCount > 0) {
    tierCode = 'PARTIAL_DOMAINS';
    tierTitle = `ผลประเมินรายด้าน (ประเมินครบแล้ว ${completedDomainsCount} จาก 10 ด้าน)`;
    tierSubtitle =
      mandatoryUnpassed > 0
        ? `ในด้านที่ประเมินแล้วพบข้อที่กฎหมายกำหนดที่ยังไม่ผ่าน ${mandatoryUnpassed} ข้อ • สามารถประเมินด้านที่เหลือต่อให้ครบ 128 ข้อเพื่อดูระดับการรับรองรวม`
        : 'ผ่านข้อบังคับกฎหมายครบทุกข้อในด้านที่ประเมินแล้ว • สามารถประเมินด้านที่เหลือต่อให้ครบ 128 ข้อเพื่อดูระดับการรับรองรวม';
    tierColor = mandatoryUnpassed > 0 ? 'amber' : 'blue';
  }

  // Strengths & Priority Gaps (prioritize completed domains; fallback to any evaluated)
  const scoredCompleted = completedDomains.filter((d) => d.percentage !== null);
  const scoredPool =
    scoredCompleted.length > 0
      ? scoredCompleted
      : domainResults.filter((d) => d.percentage !== null);
  const sortedDesc = [...scoredPool].sort((a, b) => b.percentage - a.percentage);
  const sortedAsc = [...scoredPool].sort((a, b) => a.percentage - b.percentage);

  const strongestDomains = sortedDesc.slice(0, 3);
  const weakestDomains = sortedAsc.slice(0, 3);

  const sortedUnpassedMandatory = sortGapsByRisk(unpassedMandatoryItems);
  const sortedGapBestPractice = sortGapsByRisk(gapBestPracticeItems);
  const allGapItems = sortGapsByRisk([
    ...unpassedMandatoryItems,
    ...gapBestPracticeItems,
  ]);

  return {
    totalQuestions,
    totalAnswered,
    unansweredCount,
    isFullAssessment,
    completedDomains,
    completedDomainsCount,
    evaluatedDomainsCount: evaluatedDomains.length,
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
      evaluated: mandatoryEvaluated,
      passed: mandatoryPassed,
      unpassed: mandatoryUnpassed,
      unpassedItems: sortedUnpassedMandatory,
    },
    gapBestPracticeItems: sortedGapBestPractice,
    allGapItems,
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
