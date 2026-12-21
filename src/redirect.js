function redirect(req, res) {
  if (!res || res.headersSent) return;

  const targetUrl = req && req.params ? req.params.url : null;
  if (!targetUrl) {
    return res.status(400).end('Missing url');
  }

  for (const header of ['cache-control', 'expires', 'date', 'etag']) {
    if (typeof res.removeHeader === 'function') {
      res.removeHeader(header);
    }
  }

  res.setHeader('location', encodeURI(targetUrl));
  return res.status(302).end();
}

module.exports = redirect;
