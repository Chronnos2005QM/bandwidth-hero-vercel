const { pick } = require('lodash');

const HEADERS_TO_COPY = [
  'content-type',
  'content-length',
  'cache-control',
  'expires',
  'date',
  'etag',
  'last-modified',
];

function copyHeaders(source, target) {
  if (!source || typeof source !== 'object' || !target || typeof target.setHeader !== 'function') {
    return;
  }

  const headers = pick(source, HEADERS_TO_COPY);
  for (const [key, value] of Object.entries(headers)) {
    if (value !== undefined && value !== null) {
      target.setHeader(key, value);
    }
  }
}

module.exports = copyHeaders;
