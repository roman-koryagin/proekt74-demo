export function validContact(value) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value)) return true;
  if (!/^\+?[\d\s().-]+$/u.test(value)) return false;
  const count = value.replace(/\D/g,"").length;
  return count >= 7 && count <= 15;
}

