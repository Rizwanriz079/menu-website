const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const generateQRCode = async (menuUrl) => {
  const filename = `qr-${uuidv4()}.png`;
  const filepath = path.join('uploads/qrcodes/', filename);

  // Ensure directory exists
  if (!fs.existsSync('uploads/qrcodes/')) {
    fs.mkdirSync('uploads/qrcodes/', { recursive: true });
  }

  await QRCode.toFile(filepath, menuUrl, {
    width: 400,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff'
    }
  });

  return filepath;
};

const generateQRCodeDataURL = async (menuUrl) => {
  const dataUrl = await QRCode.toDataURL(menuUrl, {
    width: 400,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff'
    }
  });

  return dataUrl;
};

module.exports = { generateQRCode, generateQRCodeDataURL };
