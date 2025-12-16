const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validateURL = (url) => {
  if (!url) return true; // Empty URLs are OK (optional)
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const validateWhatsApp = (number) => {
  if (!number) return true; // Empty is OK
  // Allow formats: +1234567890, 1234567890
  const re = /^\+?[1-9]\d{6,14}$/;
  return re.test(number.replace(/\s/g, ''));
};

const formatWhatsAppLink = (number) => {
  if (!number) return '';
  // Remove spaces and ensure it starts with country code
  const cleaned = number.replace(/\s/g, '').replace(/^\+/, '');
  return `https://wa.me/${cleaned}`;
};

module.exports = { validateEmail, validateURL, validateWhatsApp, formatWhatsAppLink };
