/**
 * Product image helpers, SVG illustrations, and html2canvas preloading utilities
 */
import { findPriceItem, normalizeText, PriceItem } from './productTranslation';

/**
 * Creates clean SVG vector illustration as a Data URL for plastic products
 */
export function getProductSvgDataUrl(productType: string, label: string = '', colorName: string = ''): string {
  const normType = (productType || '').toLowerCase();
  
  // Color palette
  let mainColor = '#2563eb'; // blue default
  let accentColor = '#1d4ed8';
  if (colorName.includes('红') || colorName.toLowerCase().includes('rouge') || colorName.toLowerCase().includes('red')) {
    mainColor = '#dc2626';
    accentColor = '#b91c1c';
  } else if (colorName.includes('绿') || colorName.toLowerCase().includes('vert') || colorName.toLowerCase().includes('green')) {
    mainColor = '#16a34a';
    accentColor = '#15803d';
  } else if (colorName.includes('黑') || colorName.toLowerCase().includes('noir') || colorName.toLowerCase().includes('black')) {
    mainColor = '#334155';
    accentColor = '#1e293b';
  } else if (colorName.includes('黄') || colorName.toLowerCase().includes('jaune') || colorName.toLowerCase().includes('yellow')) {
    mainColor = '#ca8a04';
    accentColor = '#a16207';
  } else if (colorName.includes('灰') || colorName.toLowerCase().includes('gris') || colorName.toLowerCase().includes('grey')) {
    mainColor = '#64748b';
    accentColor = '#475569';
  }

  let svgContent = '';

  if (normType.includes('bassine') || normType.includes('盆')) {
    // Basin SVG
    svgContent = `
      <ellipse cx="70" cy="85" rx="50" ry="25" fill="${mainColor}" opacity="0.9" />
      <ellipse cx="70" cy="78" rx="46" ry="20" fill="#f8fafc" />
      <ellipse cx="70" cy="80" rx="42" ry="17" fill="${accentColor}" opacity="0.8" />
      <rect x="18" y="72" width="12" height="6" rx="3" fill="${accentColor}" />
      <rect x="110" y="72" width="12" height="6" rx="3" fill="${accentColor}" />
    `;
  } else if (normType.includes('seau') || normType.includes('fut') || normType.includes('桶')) {
    // Bucket / Seau SVG
    svgContent = `
      <path d="M35 50 L45 110 Q70 118 95 110 L105 50 Z" fill="${mainColor}" opacity="0.9" />
      <ellipse cx="70" cy="50" rx="35" ry="12" fill="${accentColor}" />
      <ellipse cx="70" cy="50" rx="31" ry="9" fill="#f1f5f9" />
      <path d="M32 50 C32 25, 108 25, 108 50" fill="none" stroke="#64748b" stroke-width="4" stroke-linecap="round" />
    `;
  } else if (normType.includes('satala') || normType.includes('bidon') || normType.includes('壶')) {
    // Satalas Kettle SVG
    svgContent = `
      <circle cx="65" cy="82" r="32" fill="${mainColor}" opacity="0.9" />
      <path d="M38 78 Q22 72 20 55 Q28 55 42 70" fill="${accentColor}" />
      <path d="M78 60 Q105 60 100 88 Q92 88 78 72" fill="none" stroke="${accentColor}" stroke-width="6" stroke-linecap="round" />
      <rect x="56" y="44" width="18" height="10" rx="3" fill="${accentColor}" />
      <circle cx="65" cy="40" r="5" fill="#e2e8f0" />
    `;
  } else if (normType.includes('chaise') || normType.includes('椅')) {
    // Chair SVG
    svgContent = `
      <rect x="42" y="30" width="56" height="42" rx="6" fill="${mainColor}" />
      <path d="M48 38 L92 38 M48 48 L92 48 M48 58 L92 58" stroke="#ffffff" stroke-width="2" opacity="0.6" />
      <rect x="38" y="70" width="64" height="12" rx="4" fill="${accentColor}" />
      <line x1="44" y1="82" x2="40" y2="120" stroke="${accentColor}" stroke-width="5" stroke-linecap="round" />
      <line x1="96" y1="82" x2="100" y2="120" stroke="${accentColor}" stroke-width="5" stroke-linecap="round" />
    `;
  } else if (normType.includes('tabouret') || normType.includes('凳')) {
    // Stool SVG
    svgContent = `
      <ellipse cx="70" cy="55" rx="38" ry="14" fill="${mainColor}" />
      <ellipse cx="70" cy="52" rx="34" ry="11" fill="#f8fafc" opacity="0.2" />
      <line x1="45" y1="62" x2="38" y2="115" stroke="${accentColor}" stroke-width="6" stroke-linecap="round" />
      <line x1="95" y1="62" x2="102" y2="115" stroke="${accentColor}" stroke-width="6" stroke-linecap="round" />
      <line x1="70" y1="65" x2="70" y2="115" stroke="${accentColor}" stroke-width="5" stroke-linecap="round" />
      <path d="M42 90 Q70 95 98 90" stroke="#cbd5e1" stroke-width="3" fill="none" />
    `;
  } else if (normType.includes('pelle') || normType.includes('铲')) {
    // Shovel SVG
    svgContent = `
      <path d="M45 70 L95 70 L90 115 L50 115 Z" fill="${mainColor}" />
      <line x1="70" y1="70" x2="70" y2="30" stroke="#64748b" stroke-width="6" stroke-linecap="round" />
      <circle cx="70" cy="25" r="9" fill="none" stroke="#64748b" stroke-width="4" />
    `;
  } else if (normType.includes('poubelle') || normType.includes('垃圾')) {
    // Waste bin SVG
    svgContent = `
      <path d="M42 55 L48 115 Q70 120 92 115 L98 55 Z" fill="${mainColor}" />
      <rect x="36" y="46" width="68" height="10" rx="3" fill="${accentColor}" />
      <rect x="62" y="38" width="16" height="8" rx="3" fill="${accentColor}" />
      <line x1="56" y1="65" x2="58" y2="105" stroke="#ffffff" stroke-width="2" opacity="0.4" />
      <line x1="70" y1="65" x2="70" y2="105" stroke="#ffffff" stroke-width="2" opacity="0.4" />
      <line x1="84" y1="65" x2="82" y2="105" stroke="#ffffff" stroke-width="2" opacity="0.4" />
    `;
  } else {
    // Generic plastic container SVG
    svgContent = `
      <rect x="40" y="45" width="60" height="65" rx="8" fill="${mainColor}" opacity="0.9" />
      <rect x="36" y="40" width="68" height="10" rx="4" fill="${accentColor}" />
      <ellipse cx="70" cy="78" rx="16" ry="16" fill="#f8fafc" opacity="0.3" />
    `;
  }

  const cleanLabel = (label || '').slice(0, 15).replace(/</g, '').replace(/>/g, '');
  const cleanColor = (colorName || '').slice(0, 8);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">
    <rect width="140" height="140" fill="#f8fafc" rx="8"/>
    ${svgContent}
    ${cleanLabel ? `<text x="70" y="132" font-family="sans-serif" font-size="10" font-weight="bold" fill="#475569" text-anchor="middle">${cleanLabel}</text>` : ''}
    ${cleanColor ? `<rect x="6" y="6" width="36" height="15" rx="4" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/><text x="24" y="17" font-family="sans-serif" font-size="8" font-weight="bold" fill="#334155" text-anchor="middle">${cleanColor}</text>` : ''}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Normalizes image URLs and routes external hosts through proxy if needed
 */
export function normalizeProductImageUrl(rawUrl: string | undefined): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Already a data URI
  if (trimmed.startsWith('data:image/')) return trimmed;

  // Google Drive URL normalization
  const driveMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/id=([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    const fileId = driveMatch[1];
    return `/api/proxy-image?url=${encodeURIComponent(`https://drive.google.com/thumbnail?id=${fileId}&sz=w800`)}`;
  }

  // If already relative
  if (trimmed.startsWith('/')) return trimmed;

  // External HTTP/HTTPS URLs: route via proxy to prevent CORS canvas tainting
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return `/api/proxy-image?url=${encodeURIComponent(trimmed)}`;
  }

  return trimmed;
}

/**
 * Returns a guaranteed valid image URL (direct, proxied, or high-res SVG) for an order item
 */
export function getProductImageUrl(item: any, prices: PriceItem[] = []): string {
  if (!item) return getProductSvgDataUrl('general', 'PRODUIT');

  // 1. Check item itself for explicit image
  if (item.image && typeof item.image === 'string' && item.image.trim()) {
    return normalizeProductImageUrl(item.image);
  }
  if (item.imageUrl && typeof item.imageUrl === 'string' && item.imageUrl.trim()) {
    return normalizeProductImageUrl(item.imageUrl);
  }

  // 2. Look up price catalog for image
  const priceItem = findPriceItem(item, prices);
  if (priceItem && priceItem['图片'] && typeof priceItem['图片'] === 'string' && priceItem['图片'].trim()) {
    return normalizeProductImageUrl(priceItem['图片']);
  }

  // 3. Fallback: generate beautiful category-matching SVG illustration
  const name = `${item.materialName || ''} ${item.materialCode || ''} ${item.frenchName || ''}`;
  const label = item.materialCode || item.materialName || 'PRODUIT';
  const color = item.color || '';

  return getProductSvgDataUrl(name, label, color);
}

/**
 * Preloads all product images into base64 Data URLs so html2canvas renders instantly without network or CORS delay
 */
export async function preloadImagesForExport(container: HTMLElement): Promise<void> {
  const images = Array.from(container.querySelectorAll('img'));
  
  const loadPromises = images.map(async (img) => {
    const currentSrc = img.src;
    if (!currentSrc || currentSrc.startsWith('data:image/')) {
      return;
    }

    try {
      const dataUri = await convertUrlToDataUri(currentSrc);
      if (dataUri) {
        img.src = dataUri;
      }
    } catch (e) {
      console.warn('Could not preload image to data URI:', currentSrc, e);
    }
  });

  await Promise.all(loadPromises);
}

async function convertUrlToDataUri(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 140;
        canvas.height = img.naturalHeight || 140;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0);
        const dataUri = canvas.toDataURL('image/png');
        resolve(dataUri);
      } catch (err) {
        resolve(null);
      }
    };

    img.onerror = () => {
      resolve(null);
    };

    // Add timestamp to prevent caching issues if needed
    const separator = url.includes('?') ? '&' : '?';
    img.src = url.startsWith('data:') ? url : `${url}${separator}_t=${Date.now()}`;
  });
}
