const CONTACT_WARNING = 'Pesan tidak dapat dikirim. Demi keamanan, dilarang membagikan nomor WhatsApp/kontak pribadi. Seluruh transaksi wajib melalui website.';
const TRANSACTION_WARNING = 'Pesan tidak dapat dikirim. Harga kos sudah final; dilarang tawar-menawar atau melakukan pembayaran di luar sistem. Seluruh transaksi wajib melalui website.';

const CONTACT_PATTERNS = [
  /\bw\s*a\b|\bwhatsapp\b|\bwasap\b|\bwa\s+me\b/,
  /\bjapri\b|\bno\s+hp\b|\bnomer\b|\bnomor\b/,
  /\btelepon\b|\btelp\b|\btlp\b|\bkontak\b|\btelegram\b/,
  /\binstagram\b|\big\b|\bdm\b|\bline\b|\bchat\s+pribadi\b/
];

const TRANSACTION_PATTERNS = [
  /\bnego\b|\btawar\b|\bmenawar\b|\bbisa\s+kurang\b/,
  /\bkurangin\b|\bharga\s+pas\b|\bharga\s+net\b|\bmiring\b/,
  /\bdiskon\b|\bpotongan\s+harga\b/,
  /\bbayar\s+langsung\b|\btransfer\s+langsung\b|\btf\s+langsung\b/,
  /\bcash\s+di\s+tempat\b|\bcod\b|\bdi\s+luar\s+web\b/,
  /\bdi\s+luar\s+website\b|\bdi\s+luar\s+aplikasi\b/,
  /\btanpa\s+booking\b|\brek\s+pribadi\b/
];

const NUMBER_WORDS = {
  nol: '0',
  kosong: '0',
  satu: '1',
  dua: '2',
  tiga: '3',
  empat: '4',
  lima: '5',
  enam: '6',
  tujuh: '7',
  delapan: '8',
  sembilan: '9'
};

function containsIndonesianMobileNumber(text) {
  const spokenDigits = text.replace(
    /\b(nol|kosong|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)\b/g,
    (word) => NUMBER_WORDS[word]
  );
  return /(?<![\p{L}\d])(?:\+?[\s\p{P}\p{S}]*6[\s\p{P}\p{S}]*2|0)(?:[\s\p{P}\p{S}]*\d){8,11}(?![\p{L}\d])/u.test(spokenDigits);
}

export function validateChatMessage(text) {
  const normalizedText = String(text ?? '').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
  const originalText = String(text ?? '').toLowerCase();

  if (
    containsIndonesianMobileNumber(originalText) ||
    CONTACT_PATTERNS.some((pattern) => pattern.test(normalizedText))
  ) {
    return { valid: false, category: 'contact', message: CONTACT_WARNING };
  }

  if (TRANSACTION_PATTERNS.some((pattern) => pattern.test(normalizedText))) {
    return { valid: false, category: 'transaction', message: TRANSACTION_WARNING };
  }

  return { valid: true, category: null, message: '' };
}
