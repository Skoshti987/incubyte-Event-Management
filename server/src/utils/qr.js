const crypto = require('crypto');
const QRCode = require('qrcode');
const env = require('../config/env');

function generateBookingCode() {
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `EVF-${randomPart}`;
}

function signQrPayload({ bookingCode, bookingId, eventId }) {
  const dataString = `${bookingCode}|${bookingId}|${eventId}`;
  const signature = crypto
    .createHmac('sha256', env.qrHmacSecret)
    .update(dataString)
    .digest('hex')
    .slice(0, 24);

  return JSON.stringify({
    v: 1,
    code: bookingCode,
    bid: String(bookingId),
    eid: String(eventId),
    sig: signature,
  });
}

function verifyQrToken(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') {
    return { valid: false, reason: 'Empty ticket payload' };
  }

  const trimmed = rawInput.trim();
  if (trimmed.startsWith('EVF-') && !trimmed.startsWith('{')) {
    return { valid: true, mode: 'code', bookingCode: trimmed.toUpperCase() };
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed.code || !parsed.bid || !parsed.eid || !parsed.sig) {
      return { valid: false, reason: 'Malformed QR ticket structure' };
    }

    const expectedSig = crypto
      .createHmac('sha256', env.qrHmacSecret)
      .update(`${parsed.code}|${parsed.bid}|${parsed.eid}`)
      .digest('hex')
      .slice(0, 24);

    const sigBuf = Buffer.from(String(parsed.sig));
    const expectedBuf = Buffer.from(expectedSig);

    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return { valid: false, reason: 'Invalid or tampered QR signature' };
    }

    return {
      valid: true,
      mode: 'qr',
      bookingCode: String(parsed.code).toUpperCase(),
      bookingId: String(parsed.bid),
      eventId: String(parsed.eid),
    };
  } catch {
    return { valid: false, reason: 'Unrecognized QR ticket format' };
  }
}

async function generateQrDataUrl(qrToken) {
  return QRCode.toDataURL(qrToken, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}

module.exports = {
  generateBookingCode,
  signQrPayload,
  verifyQrToken,
  generateQrDataUrl,
};
