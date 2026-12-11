import { getTurnstileToken, isTurnstileConfigured } from './turnstile';

/**
 * Submits completed assessment data to Google Apps Script Web App Webhook.
 * Security controls:
 * - Strictly allows only Google Apps Script /exec HTTPS URLs (both Workspace & standard)
 * - Sends minimal raw payload (demographics + rawAnswers + Turnstile token); server computes all scores & tiers
 * - Uses text/plain to avoid CORS preflight while delivering valid JSON
 */

const VALID_GAS_URL_REGEX =
  /^https:\/\/script\.google\.com\/(?:a\/macros\/[A-Za-z0-9.-]+\/s|macros\/s)\/[A-Za-z0-9_-]+\/exec$/;

const ERROR_MESSAGES_TH = {
  captcha_failed: 'การยืนยันความปลอดภัยไม่สำเร็จ กรุณาลองส่งใหม่อีกครั้ง',
  rate_limited: 'มีผู้ใช้งานส่งข้อมูลพร้อมกันจำนวนมาก กรุณารอสักครู่แล้วลองใหม่',
  busy: 'ระบบกำลังบันทึกข้อมูลจำนวนมาก กรุณาลองส่งใหม่อีกครั้ง',
  invalid_payload: 'ข้อมูลบางรายการไม่ถูกต้อง กรุณาตรวจสอบข้อมูลบริบทองค์กรและลองใหม่',
  payload_too_large: 'ขนาดข้อมูลเกินกำหนด',
  bad_request: 'รูปแบบคำขอไม่ถูกต้อง',
  server_error: 'ไม่สามารถบันทึกข้อมูลได้ชั่วคราว กรุณาลองใหม่อีกครั้ง',
};

function getWebhookUrl() {
  const runtimeUrl =
    typeof window !== 'undefined' ? window.__APP_CONFIG__?.GAS_WEBHOOK_URL?.trim() : '';
  const buildUrl = import.meta.env.VITE_GAS_WEBHOOK_URL?.trim() || '';
  const candidate = runtimeUrl || buildUrl;
  return VALID_GAS_URL_REGEX.test(candidate) ? candidate : '';
}

export function isWebhookConfigured() {
  return Boolean(getWebhookUrl());
}

export function buildSubmissionPayload({ submissionId, demographics, answers }) {
  return {
    submissionId,
    businessType: demographics.businessType,
    tsicCategory: demographics.tsicCategory || '',
    orgSize: demographics.orgSize,
    jobLevel: demographics.jobLevel,
    department: demographics.department,
    rawAnswers: answers,
  };
}

export async function submitToGoogleSheet(payload) {
  const webhookUrl = getWebhookUrl();
  if (!webhookUrl) {
    return { status: 'unconfigured' };
  }

  let turnstileToken = null;
  if (isTurnstileConfigured()) {
    try {
      turnstileToken = await getTurnstileToken();
    } catch {
      return {
        status: 'error',
        code: 'captcha_failed',
        message: ERROR_MESSAGES_TH.captcha_failed,
      };
    }
  }

  const bodyPayload = turnstileToken ? { ...payload, turnstileToken } : payload;

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(bodyPayload),
    });

    if (!response.ok) {
      return {
        status: 'error',
        code: 'http_error',
        message: 'ไม่สามารถเชื่อมต่อระบบบันทึกผลได้ชั่วคราว',
      };
    }

    const text = await response.text();
    try {
      const json = JSON.parse(text);
      if (json.status === 'error') {
        const code = json.code || 'server_error';
        return {
          status: 'error',
          code,
          message: ERROR_MESSAGES_TH[code] || ERROR_MESSAGES_TH.server_error,
        };
      }
      return { status: 'sent', data: json };
    } catch {
      return { status: 'sent' };
    }
  } catch {
    return {
      status: 'error',
      code: 'network_error',
      message: 'การเชื่อมต่อเครือข่ายขัดข้อง กรุณาลองใหม่อีกครั้ง',
    };
  }
}
