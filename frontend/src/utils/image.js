export const FALLBACK_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="100%" height="100%" fill="#FBF6EE"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#B8860B" font-family="Arial" font-size="28">D-KartS</text></svg>`);

export const cloudinaryUrl = (url = '', { width, height, crop = 'limit', quality = 'auto', format = 'auto' } = {}) => {
  if (!url || !String(url).includes('/res.cloudinary.com/') || !String(url).includes('/upload/')) return url;
  const t = [`f_${format}`, `q_${quality}`];
  if (width) t.push(`w_${Math.round(width)}`);
  if (height) t.push(`h_${Math.round(height)}`);
  if (width || height) t.push(`c_${crop}`);
  return String(url).replace('/upload/', `/upload/${t.join(',')}/`);
};

export const handleImgError = (e) => {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = '1';
  e.currentTarget.src = FALLBACK_IMG;
};

export const cloudinarySrcSet = (url = '', widths = [320, 480, 640, 900]) => {
  if (!url || !String(url).includes('/res.cloudinary.com/') || !String(url).includes('/upload/')) return undefined;
  return widths.map((width) => `${cloudinaryUrl(url, { width })} ${width}w`).join(', ');
};
