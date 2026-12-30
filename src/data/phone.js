// Phone number helpers shared by leads and contacts.
const onlyDigits = (s) => (s || '').replace(/\D/g, '');

// Local number without the country code or a leading 0.
export function localDigits(phone, code) {
  let n = onlyDigits(phone).replace(/^00/, '');
  const cc = onlyDigits(code);
  if (n.startsWith(cc) && n.length >= cc.length + 8) n = n.slice(cc.length);
  return n.replace(/^0/, '');
}
export const maskPhone = (code, digits) => code + ' ' + digits.slice(0, 2) + ' ••• ' + digits.slice(-4);
