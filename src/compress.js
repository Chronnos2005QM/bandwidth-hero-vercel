const crypto = require('crypto');
const sharp = require('sharp');
const NodeCache = require('node-cache');

const imageCache = new NodeCache({ stdTTL: 60 * 60 * 24 });

async function compress(req, res, input) {
  const params = req.params || {};
  const useWebp = params.webp !== false;
  const format = useWebp ? 'webp' : 'jpeg';
  const quality = Math.min(Math.max(Number(params.quality) || 40, 10), 95);
  const grayscale = Boolean(params.grayscale);

  const hash = crypto.createHash('sha1').update(input).digest('hex');
  const key = `${hash}:${format}:${grayscale ? 1 : 0}:${quality}`;

  let compressed = imageCache.get(key);

  if (!compressed) {
    try {
      let pipeline = sharp(input, { failOnError: false });

      if (grayscale) {
        pipeline = pipeline.grayscale();
      }

      if (format === 'webp') {
        compressed = await pipeline
          .webp({ quality, effort: 2 })
          .toBuffer();
      } else {
        compressed = await pipeline
          .jpeg({ quality, mozjpeg: true, progressive: true })
          .toBuffer();
      }

      imageCache.set(key, compressed);
    } catch (err) {
      if (res && !res.headersSent) {
        const originType = params.originType || 'application/octet-stream';
        res.setHeader('content-type', originType);
        res.setHeader('content-length', input.length);
        res.setHeader('content-encoding', 'identity');
        res.setHeader('x-proxy-compressed', '0');
        return res.status(200).end(input);
      }
      return;
    }
  }

  if (res && !res.headersSent) {
    const originSize = Number(params.originSize) || input.length;
    res.setHeader('content-type', `image/${format}`);
    res.setHeader('content-length', compressed.length);
    res.setHeader('x-original-size', originSize);
    res.setHeader('x-bytes-saved', Math.max(originSize - compressed.length, 0));
    res.setHeader('content-encoding', 'identity');
    res.status(200);
    res.write(compressed);
    return res.end();
  }
}

module.exports = compress;
