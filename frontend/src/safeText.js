export function safeText(val, lang = 'en') {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
    return String(val);
  }
  if (Array.isArray(val)) {
    return val.map((item) => safeText(item, lang)).filter(Boolean).join(', ');
  }
  if (typeof val === 'object') {
    const picked = val[lang] ?? val.en ?? val.bn ?? val.hi ?? '';
    if (typeof picked === 'object' && picked !== null) {
      return safeText(picked, lang);
    }
    if (picked !== '') return String(picked);
    const firstPrimitive = Object.values(val).find(
      (v) => typeof v === 'string' || typeof v === 'number'
    );
    return firstPrimitive !== undefined ? String(firstPrimitive) : '';
  }
  return '';
}