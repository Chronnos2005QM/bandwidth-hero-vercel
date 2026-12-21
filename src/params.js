const DEFAULT_QUALITY = 40;

function params(req, res, next) {
  let url = req.query.url;
  if (Array.isArray(url)) url = url.join('&url=');
  if (!url) return res.end('bandwidth-hero-proxy');

  url = url.replace(/http:\/\/1\.1\.1\.\d\/bmi\/(https?:\/\/)/i, '$1');

  const jpegFlag = String(req.query.jpeg || '').toLowerCase();
  const bwFlag = String(req.query.bw || '').toLowerCase();

  req.params = req.params || {};
  req.params.url = url;
  req.params.webp = !['1', 'true', 'yes'].includes(jpegFlag);
  req.params.grayscale = ['1', 'true', 'yes'].includes(bwFlag);
  req.params.quality = parseInt(req.query.l || req.query.quality, 10) || DEFAULT_QUALITY;

  next();
}

module.exports = params;
