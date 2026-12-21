const axios = require('axios');
const https = require('https');
const shouldCompress = require('./shouldCompress');
const redirect = require('./redirect');
const compress = require('./compress');
const bypass = require('./bypass');
const copyHeaders = require('./copyHeaders');

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

async function proxy(req, res) {
  const url = (req.params && req.params.url) || (req.query && req.query.url);
  if (!url) {
    return res.status(400).send('Missing url');
  }

  req.params = req.params || {};
  req.params.url = url;
  req.params.webp =
    req.params.webp !== undefined
      ? req.params.webp
      : !['0', 'false', 'no'].includes(String((req.query && req.query.jpeg) || '').toLowerCase());
  req.params.grayscale =
    req.params.grayscale !== undefined
      ? req.params.grayscale
      : ['1', 'true', 'yes'].includes(String((req.query && req.query.bw) || '').toLowerCase());
  req.params.quality = Number(
    req.params.quality || (req.query && (req.query.l || req.query.quality)) || 40
  );

  const headers = {
    cookie: req.headers.cookie,
    dnt: req.headers.dnt,
    referer: req.headers.referer,
    'user-agent': 'Bandwidth-Hero Compressor',
    'x-forwarded-for': req.headers['x-forwarded-for'] || req.ip,
    via: '1.1 bandwidth-hero',
  };

  try {
    const response = await axios.get(url, {
      headers,
      timeout: 10000,
      maxRedirects: 5,
      responseType: 'arraybuffer',
      httpsAgent,
      validateStatus: () => true,
    });

    if (response.status >= 400) {
      if (res && !res.headersSent) {
        return redirect(req, res);
      }
      return;
    }

    const buffer = Buffer.from(response.data);
    const safeHeaders = response && response.headers ? response.headers : {};
    copyHeaders(safeHeaders, res);
    res.setHeader('content-encoding', 'identity');

    req.params.originType = safeHeaders['content-type'] || '';
    req.params.originSize = buffer.length;

    if (shouldCompress(req)) {
      return await compress(req, res, buffer);
    }
    return await bypass(req, res, buffer);
  } catch (error) {
    if (res && !res.headersSent) {
      return res.status(502).send(error.message || 'Proxy error');
    }
  }
}

module.exports = proxy;
