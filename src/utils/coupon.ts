/**
 * Utility to identify Coupon / Discount items (e.g. 优惠券, BON DE RÉDUCTION)
 */
export const isCouponMaterial = (m: any): boolean => {
  if (!m) return false;
  const name = String(m['物料名称'] || m.materialName || '').trim();
  const code = String(m['物料代码'] || m.materialCode || '').trim();
  const french = String(
    m['法语名'] || m['法语名称'] || m['法语'] || 
    m['Désignation'] || m['Designation'] || m['Nom du produit'] || 
    m['Description'] || m.frenchName || ''
  ).trim();
  const cat = String(m.category || m['品类'] || m['分类'] || '').trim();

  // Strip diacritics / accents for robust matching (e.g., RÉDUCTION -> REDUCTION)
  const stripAccents = (str: string) => 
    str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

  const normName = stripAccents(name);
  const normCode = stripAccents(code);
  const normFrench = stripAccents(french);
  const normCat = stripAccents(cat);

  return (
    name.includes('优惠券') ||
    name.includes('优惠卷') ||
    normName.includes('REDUCTION') ||
    normCode.includes('BON DE REDUCTION') ||
    normCode.includes('REDUCTION') ||
    normFrench.includes('BON DE REDUCTION') ||
    normFrench.includes('REDUCTION') ||
    cat.includes('优惠券') ||
    normCat.includes('REDUCTION')
  );
};
