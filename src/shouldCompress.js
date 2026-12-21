const MIN_COMPRESS_LENGTH = 1024;
const IMAGE_FILE_REGEX = /^image\/(jpeg|png|gif|webp)/i;

function shouldCompress({ headers = {}, params = {} }) {
  const originSize = Number(params.originSize || 0);
  const originType = String(headers['content-type'] || params.originType || '');

  if (!IMAGE_FILE_REGEX.test(originType)) {
    return false;
  }

  if (originSize < MIN_COMPRESS_LENGTH) {
    return false;
  }

  return true;
}

module.exports = shouldCompress;
