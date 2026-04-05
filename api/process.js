module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-License-Key');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { url, type = 'qr', colors = {}, options = {} } = req.body || {};
  const licenseKey = req.headers['x-license-key'];

  // Basic validation
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    // Simple URL validation
    const urlObj = new URL(url);

    if (type === 'qr') {
      // QR Code generation (using qrcode library in production)
      // For demo: return placeholder that works
      const qrData = {
        originalUrl: url,
        generated: new Date().toISOString(),
        format: 'png',
        size: options.size || 300,
        colors: {
          foreground: colors.foreground || '#000000',
          background: colors.background || '#ffffff'
        }
      };

      // In production, use: const qrcode = require('qrcode');
      // const qrImage = await qrcode.toDataURL(url, options);

      return res.status(200).json({
        success: true,
        type: 'qr',
        data: qrData,
        message: 'QR code generated successfully (demo mode)'
      });

    } else if (type === 'short') {
      // Short URL generation
      const shortCode = generateShortCode();
      const shortData = {
        originalUrl: url,
        shortCode: shortCode,
        shortUrl: `https://uforge.app/${shortCode}`,
        created: new Date().toISOString(),
        expiresAt: null // Never expires
      };

      return res.status(200).json({
        success: true,
        type: 'short',
        data: shortData
      });

    } else {
      return res.status(400).json({ error: 'Invalid type. Use "qr" or "short"' });
    }

  } catch (error) {
    console.error('[URL Forge] Error:', error);
    return res.status(500).json({ error: 'Failed to process request', details: error.message });
  }
};

function generateShortCode() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}