/**
 * Product translation and matching utilities for French export (Bon de Commande)
 */

export interface PriceItem {
  '物料名称': string;
  '物料代码': string;
  '法语名'?: string;
  '法语名称'?: string;
  '法语'?: string;
  'Désignation'?: string;
  'Designation'?: string;
  'Nom du produit'?: string;
  'Description'?: string;
  'A级单价': string;
  'B级单价': string;
  'C级单价': string;
  'D级单价': string;
  '图片': string;
  [key: string]: any;
}

export const PRODUCT_ALIASES_FR: Record<string, string> = {
  // Chaises & Tabourets
  '进口款儿童椅(鲜艳)': 'CHAISE ENFANT IMPORTEE CLAIRE PM',
  '进口款儿童椅（鲜艳）': 'CHAISE ENFANT IMPORTEE CLAIRE PM',
  '进口款儿童椅': 'CHAISE ENFANT IMPORTEE PM',
  '儿童椅(鲜艳)': 'CHAISE ENFANT CLAIRE PM',
  '儿童椅（鲜艳）': 'CHAISE ENFANT CLAIRE PM',
  '进口款椅子': 'CHAISE IMPORTEE',
  '进口椅子': 'CHAISE IMPORTEE',
  '扶手椅子-菱形钢管椅--90': 'CHAISE PIED METAL 01',
  '扶手椅子/': 'CHAISE PIED METAL 01',
  '菱格钢管椅': 'CHAISE PIED METAL 01',
  '扶手大靠背椅': 'FAUTEUIL GRAND DOSSIER',
  '扶手椅子': 'CHAISE AVEC ACCOUDOIRS',
  '塑料圆凳': 'TABOURET ROND',
  '塑料方凳': 'TABOURET CARRE',
  '凳子/ 47高': 'TABOURET 47CM',
  '凳子 47高': 'TABOURET 47CM',
  '穆斯林椅子': 'CHAISE MUSULMAN',

  // Satalas & Bidons & Tasses
  '1l水壶': 'SATALAS 1L',
  '1升水壶': 'SATALAS 1L',
  '2.5l水壶': 'SATALAS 2.5L',
  '2.5升水壶': 'SATALAS 2.5L',
  '3.5l水壶': 'SATALAS 3.5L',
  '3.5升水壶': 'SATALAS 3.5L',
  '20l油壶': 'BIDON 20L',
  '0.4升v型口杯': 'TASSE 0.4L V',
  '0.4lv型口杯': 'TASSE 0.4L V',
  '0.4升口杯': 'TASSE 0.4L',
  '0.4l口杯': 'TASSE 0.4L',
  '0.4升水杯': 'GOBLET 0.4L',
  '0.4l水杯': 'GOBLET 0.4L',

  // Bassines & Bacs
  '7l盆(鲜艳)': 'BASSINE 7L VIVE',
  '7l盆（鲜艳）': 'BASSINE 7L VIVE',
  '7l盆': 'BASSINE 7L',
  '15l盆': 'BASSINE 15L',
  '15l厚盆': 'BASSINE 15L NOIR LOURD',
  '30l方耳盆': 'BASSINE 30L POIGNEE CARRE',
  '30l圆耳盆': 'BASSINE POIGNEE CLAIR 30L RONDE',
  '40l簿塑料盆': 'BASSINE CLAIR 40L LEGER',
  '套盆a/': 'BOL A',
  '套盆a': 'BOL A',
  '套盆a+b+c': 'BOL A+B+C',

  // Seaux & Poubelles
  '25l水桶': 'SEAU 25L',
  '25l桶': 'SEAU 25L',
  '带盖垃圾桶 50l': 'POUBELLE 50L AVEC COUVERCLE',
  '50l垃圾桶': 'POUBELLE 50L',
  '带盖水桶 60l': 'FUT 60L AVEC COUVERCLE',
  '60l水桶': 'FUT 60L',
  '带盖水桶 100l': 'FUT 100L AVEC COUVERCLE',
  '100l水桶': 'FUT 100L',

  // Autres articles
  '铲子': 'PELLE PLASTIQUE',
  '勺子': 'LOUCHE',
  '扁平果盘(大)': 'PANIER PLAT GRAND',
  '扁平果盘(中)': 'PANIER PLAT MID',
  '扁平果盘(小)': 'PANIER PLAT PETIT',
  '不锈钢水塔 1000l': 'RESERVOIR INOX 1000L',
  '不锈钢水塔 2000l': 'RESERVOIR INOX 2000L',
  '过滤器 3pouce': 'FILTRE 3 POUCES',
  '滴灌带 drip tape type 200': 'BANDE GOUTTE-A-GOUTTE TYPE 200'
};

export function normalizeText(str: string): string {
  return (str || '')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Checks if a string contains any Chinese characters
 */
export function hasChinese(str: string | undefined | null): boolean {
  if (!str) return false;
  return /[\u4e00-\u9fa5]/.test(str);
}

/**
 * Extracts clean French name from PriceItem record
 */
export function getFrenchNameFromPrice(p: PriceItem | undefined | null): string {
  if (!p) return '';
  const candidates = [
    p['法语名'],
    p['法语名称'],
    p['Désignation'],
    p['Designation'],
    p['Nom du produit'],
    p['Description'],
    p['法语'],
    p['物料代码']
  ];

  for (const c of candidates) {
    if (c && typeof c === 'string' && c.trim()) {
      const trimmed = c.trim();
      // If it has NO Chinese characters, it is a valid French name!
      if (!hasChinese(trimmed)) {
        return trimmed;
      }
    }
  }

  // Fallback to alias if candidate has Chinese
  const rawCode = (p['物料代码'] || '').trim();
  const rawName = (p['物料名称'] || '').trim();
  if (PRODUCT_ALIASES_FR[normalizeText(rawCode)]) return PRODUCT_ALIASES_FR[normalizeText(rawCode)];
  if (PRODUCT_ALIASES_FR[normalizeText(rawName)]) return PRODUCT_ALIASES_FR[normalizeText(rawName)];

  return '';
}

/**
 * Robust matching between an order item and price catalog
 */
export function findPriceItem(item: any, prices: PriceItem[] = []): PriceItem | undefined {
  if (!item || !Array.isArray(prices) || prices.length === 0) return undefined;
  
  const code = item.materialCode || '';
  const name = item.materialName || '';
  const fr = item.frenchName || '';
  const normCode = normalizeText(code);
  const normName = normalizeText(name);
  const normFr = normalizeText(fr);

  // 1. Exact match on code or name
  let found = prices.find((p: any) => {
    const pCode = normalizeText(p['物料代码']);
    const pName = normalizeText(p['物料名称']);
    const pFr = normalizeText(p['法语名'] || p['Désignation'] || p['Designation']);
    return (
      (pCode && (pCode === normCode || pCode === normName || pCode === normFr)) ||
      (pName && (pName === normName || pName === normCode || pName === normFr)) ||
      (pFr && (pFr === normFr || pFr === normCode || pFr === normName))
    );
  });

  if (found) return found;

  // 2. Partial match on name
  found = prices.find((p: any) => {
    const pName = normalizeText(p['物料名称']);
    return pName && normName && (normName.includes(pName) || pName.includes(normName));
  });

  if (found) return found;

  // 3. Partial match on code
  found = prices.find((p: any) => {
    const pCode = normalizeText(p['物料代码']);
    return pCode && normCode && (normCode.includes(pCode) || pCode.includes(normCode));
  });

  return found;
}

/**
 * Main translation function for Designation column in PDF/Image export
 * Guarantees 100% French text without Chinese characters!
 */
export function translateProductToFrench(item: any, prices: PriceItem[] = []): string {
  if (!item) return '-';

  // 1. If explicit frenchName is already clean French
  if (item.frenchName && !hasChinese(item.frenchName)) {
    return item.frenchName.toUpperCase().trim();
  }

  // 2. If materialCode has no Chinese and looks like a French designation (e.g., CHAISE IMPORTE, SATALAS 1L)
  const code = (item.materialCode || '').trim();
  if (code && !hasChinese(code) && code.length > 2 && !code.startsWith('ORD-') && !code.startsWith('NEW')) {
    // If it's not a generic raw code like AE00475
    if (!/^[A-Z]{2}\d{4,5}$/.test(code)) {
      return code.toUpperCase();
    }
  }

  // 3. Check alias dictionary for materialName and materialCode
  const normName = normalizeText(item.materialName || '');
  const normCode = normalizeText(code);
  if (PRODUCT_ALIASES_FR[normName]) return PRODUCT_ALIASES_FR[normName];
  if (PRODUCT_ALIASES_FR[normCode]) return PRODUCT_ALIASES_FR[normCode];

  // 4. Look up price catalog for French name
  const priceItem = findPriceItem(item, prices);
  if (priceItem) {
    const frName = getFrenchNameFromPrice(priceItem);
    if (frName) return frName.toUpperCase();
  }

  // 5. Intelligent rule-based translation for plastic goods (guarantees NO Chinese characters)
  const rawName = (item.materialName || '').trim();
  
  // Extract volume/size if present (e.g. 7L, 15L, 25L, 50L, 1L, 2.5L, 3.5L)
  const volMatch = rawName.match(/(\d+(?:\.\d+)?\s*(?:l|升))/i) || code.match(/(\d+(?:\.\d+)?\s*(?:l|升))/i);
  const volume = volMatch ? volMatch[1].toUpperCase().replace(/升/, 'L').trim() : '';

  if (rawName.includes('盆')) {
    const qual = rawName.includes('鲜艳') ? ' VIVE' : (rawName.includes('厚') ? ' LOURD' : (rawName.includes('薄') ? ' LEGER' : ''));
    return `BASSINE ${volume}${qual}`.trim();
  }
  if (rawName.includes('垃圾桶')) {
    return `POUBELLE ${volume} AVEC COUVERCLE`.trim();
  }
  if (rawName.includes('水桶') || rawName.includes('桶')) {
    if (volume.includes('60') || volume.includes('100')) {
      return `FUT ${volume} AVEC COUVERCLE`.trim();
    }
    return `SEAU ${volume}`.trim();
  }
  if (rawName.includes('水壶') || rawName.includes('油壶') || rawName.includes('壶')) {
    if (rawName.includes('油')) return `BIDON ${volume}`.trim();
    return `SATALAS ${volume}`.trim();
  }
  if (rawName.includes('口杯') || rawName.includes('水杯') || rawName.includes('杯')) {
    if (rawName.includes('口')) return `TASSE ${volume}`.trim();
    return `GOBLET ${volume}`.trim();
  }
  if (rawName.includes('儿童椅')) {
    return `CHAISE ENFANT IMPORTEE`.trim();
  }
  if (rawName.includes('靠背椅') || rawName.includes('扶手椅')) {
    return `FAUTEUIL GRAND DOSSIER`.trim();
  }
  if (rawName.includes('椅子') || rawName.includes('椅')) {
    return `CHAISE IMPORTEE`.trim();
  }
  if (rawName.includes('圆凳')) {
    return `TABOURET ROND`.trim();
  }
  if (rawName.includes('方凳') || rawName.includes('凳')) {
    return `TABOURET CARRE`.trim();
  }
  if (rawName.includes('铲')) {
    return `PELLE PLASTIQUE`.trim();
  }
  if (rawName.includes('餐盘') || rawName.includes('盘')) {
    return `ASSIETTE / PANIER PLAT`.trim();
  }

  // 6. If clean code is available, return it
  if (code && !hasChinese(code)) {
    return code.toUpperCase();
  }

  // 7. Last resort fallback (French generic designation)
  return 'ARTICLE PLASTIQUE';
}
