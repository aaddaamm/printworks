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

export const QUOTE_FILE_LIMIT = 4_000_000;
const quoteFileTypes = new Set([
  "jpg",
  "jpeg",
  "png",
  "heic",
  "stl",
  "3mf",
  "obj",
]);

export function quoteFileExtension(filename) {
  return filename.toLowerCase().split(".").pop();
}

export function quoteFileError(file) {
  if (file.size > QUOTE_FILE_LIMIT) {
    return "Choose a file up to 4 MB or add a share link below.";
  }
  if (
    !file.size ||
    !file.name.includes(".") ||
    !quoteFileTypes.has(quoteFileExtension(file.name))
  ) {
    return "Choose a nonempty JPG, PNG, HEIC, STL, 3MF or OBJ file.";
  }
  return "";
}
