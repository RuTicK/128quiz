/**
 * Submits completed assessment data to Google Apps Script Web App Webhook.
 * Uses text/plain content-type to avoid CORS preflight issues with Google Apps Script doPost.
 */

function getWebhookUrl() {
  const runtimeUrl =
    typeof window !== 'undefined' ? window.__APP_CONFIG__?.GAS_WEBHOOK_URL?.trim() : '';
  const buildUrl = import.meta.env.VITE_GAS_WEBHOOK_URL?.trim() || '';
  const candidate = runtimeUrl || buildUrl;
  // บังคับใช้ HTTPS เท่านั้นเพื่อความปลอดภัยของการรับส่งข้อมูล
  return /^https:\/\//i.test(candidate) ? candidate : '';
}

export function isWebhookConfigured() {
  return Boolean(getWebhookUrl());
}

export function buildSubmissionPayload({ submissionId, demographics, results, answers }) {
  const domainScores = {};
  for (const d of results.domainResults) {
    if (!d.hasAnyAnswer) {
      domainScores[String(d.id)] = 'ยังไม่ประเมิน';
    } else {
      domainScores[String(d.id)] = d.percentage !== null ? `${d.percentage}%` : 'N/A';
    }
  }

  return {
    submissionId,
    submittedAt: new Date().toISOString(),
    businessType: demographics.businessType,
    tsicCategory: demographics.tsicCategory || '',
    orgSize: demographics.orgSize,
    jobLevel: demographics.jobLevel,
    department: demographics.department,
    totalScore: results.totalScore,
    maxPossibleScore: results.maxPossibleScore,
    percentage: `${results.overallPercentage}%`,
    passMandatoryCount: results.mandatory.passed,
    mandatoryUnpassedCount: results.mandatory.unpassed,
    certificationTier: results.tier.title,
    domainScores,
    rawAnswers: answers,
  };
}

export async function submitToGoogleSheet(payload) {
  const webhookUrl = getWebhookUrl();
  if (!webhookUrl) {
    return { status: 'unconfigured' };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        status: 'error',
        message: `HTTP ${response.status}: ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์บันทึกผลได้`,
      };
    }

    const text = await response.text();
    try {
      const json = JSON.parse(text);
      if (json.status === 'error') {
        return { status: 'error', message: json.message || 'เกิดข้อผิดพลาดจาก Google Apps Script' };
      }
      return { status: 'sent', data: json };
    } catch {
      // Some GAS deployments redirect and return HTML/opaque OK
      return { status: 'sent' };
    }
  } catch (err) {
    return {
      status: 'error',
      message: err?.message || 'การเชื่อมต่อเครือข่ายขัดข้อง',
    };
  }
}
