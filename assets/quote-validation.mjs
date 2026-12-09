export function isQuoteContact(value) {
  const contact = value.trim();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phone = /^\+?[\d\s().-]+$/;
  const digits = contact.replace(/\D/g, "");
  return (
    email.test(contact) ||
    (phone.test(contact) && digits.length >= 10 && digits.length <= 15)
  );
}

export function isQuoteShareLink(value) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return (
      /^https?:\/\//i.test(value) &&
      !/\s/.test(value) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
