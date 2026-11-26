import React, { useState, useEffect, useMemo, useRef } from 'react';
import { isCouponMaterial } from '../utils/coupon';

interface InventoryItem {
  '物料名称': string;
  '颜色': string;
  '可用量': string;
  ' 物料编码 ': string;
  '规格型号'?: string;
}

interface PriceItem {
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
}

interface OrderItem {
  id: string;
  materialCode: string;
  inventoryCode?: string;
  specification?: string;
  materialName: string;
  color: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Props {
  key?: string | number;
  materialCode: string;
  customerLevel: string;
  inventory: InventoryItem[];
  prices: PriceItem[];
  initialItems?: OrderItem[];
  onItemsChange: (materialCode: string, items: OrderItem[]) => void;
  onZoomImage: (url: string) => void;
  translateColor?: (color: string) => string;
  isFrench?: boolean;
  todayConsumption?: Record<string, number>;
  compact?: boolean;
  maskStock?: boolean;
}

const MASKED_STOCK_CACHE_KEY = 'ttp_masked_stock_cache';

/**
 * 客户库存脱敏规则：
 * 1. 实际库存扣除当日占用后，除以10算出计算值
 * 2. 计算值 > 200：显示 180 ～ 220 之间的随机数
 * 3. 计算值在 80 ～ 200：显示 80 ～ 120 之间的随机数
 * 4. 实际可用量 < 800（计算值 < 80）：计算值为实际可用量除以10取整数（若 <= 0 则显示 0 且标为售罄 Épuisé）
 * 5. 随机数一旦生成，就不要变了（持久化缓存）
 */
function getMaskedStock(itemKey: string, actualStock: number, todayConsumed: number): { displayStock: number; isSoldOut: boolean } {
  const actualAvailable = Math.max(0, actualStock - todayConsumed);
  const calcValue = actualAvailable / 10;

  if (calcValue < 80) {
    const intVal = Math.floor(actualAvailable / 10);
    return { displayStock: Math.max(0, intVal), isSoldOut: intVal <= 0 };
  }

  let cache: Record<string, { value: number; range: string }> = {};
  try {
    const raw = localStorage.getItem(MASKED_STOCK_CACHE_KEY);
    if (raw) cache = JSON.parse(raw);
  } catch (e) {}

  const rangeType = calcValue > 200 ? '>200' : '80-200';
  const cachedEntry = cache[itemKey];

  if (cachedEntry && cachedEntry.range === rangeType) {
    if (rangeType === '>200' && cachedEntry.value >= 180 && cachedEntry.value <= 220) {
      return { displayStock: cachedEntry.value, isSoldOut: false };
    }
    if (rangeType === '80-200' && cachedEntry.value >= 80 && cachedEntry.value <= 120) {
      return { displayStock: cachedEntry.value, isSoldOut: false };
    }
  }

  let generatedValue: number;
  if (rangeType === '>200') {
    generatedValue = Math.floor(180 + Math.random() * (220 - 180 + 1));
  } else {
    generatedValue = Math.floor(80 + Math.random() * (120 - 80 + 1));
  }

  cache[itemKey] = { value: generatedValue, range: rangeType };
  try {
    localStorage.setItem(MASKED_STOCK_CACHE_KEY, JSON.stringify(cache));
  } catch (e) {}

  return { displayStock: generatedValue, isSoldOut: false };
}

export default function MaterialConfigurator({
  materialCode,
  customerLevel,
  inventory,
  prices,
  initialItems = [],
  onItemsChange,
  onZoomImage,
  translateColor,
  isFrench,
  todayConsumption = {},
  compact = false,
  maskStock = false
}: Props) {
  const [totalQuantity, setTotalQuantity] = useState<number | ''>('');
  const [manualQuantities, setManualQuantities] = useState<Record<string, number>>({});
  const [manualUnitPrice, setManualUnitPrice] = useState<number | ''>('');
  const [isExpanded, setIsExpanded] = useState(false);

  const getRealTimeStockCount = (c: InventoryItem) => {
    const code = (c[' 物料编码 '] || (c as any)['物料编码'] || '').trim();
    const base = Number(c['可用量']) || 0;
    const consumed = todayConsumption[code] || 0;
    
    if (maskStock) {
      const itemKey = code || `${materialCode}_${c['颜色']}`;
      return getMaskedStock(itemKey, base, consumed).displayStock;
    }
    
    return Math.max(0, base - consumed);
  };

  // Initialize from initialItems
  useEffect(() => {
    if (initialItems && initialItems.length > 0) {
      let total = 0;
      const manuals: Record<string, number> = {};
      
      // We need to map color to invKey
      // But we don't have availableColors computed yet in this effect scope easily,
      // so we can just do it when availableColors is ready.
    }
  }, []);

  const selectedMaterialPrice = useMemo(() => 
    prices.find(p => String(p['物料代码']).trim() === String(materialCode).trim()),
  [prices, materialCode]);

  useEffect(() => {
    if (!selectedMaterialPrice) {
      setManualUnitPrice('');
      return;
    }
    const levelKey = `${customerLevel}级单价` as keyof PriceItem;
    const priceStr = String(selectedMaterialPrice[levelKey] ?? '0');
    const price = parseFloat(priceStr.replace(/[^0-9.-]+/g, '')) || 0;
    setManualUnitPrice(price);
  }, [selectedMaterialPrice, customerLevel]);

  const isCoupon = useMemo(() => isCouponMaterial(selectedMaterialPrice), [selectedMaterialPrice]);

  const availableColors = useMemo(() => {
    if (!materialCode || !selectedMaterialPrice) return [];
    const selectedName = selectedMaterialPrice['物料名称']?.trim();
    if (!selectedName) return [];
    const matched = inventory.filter(i => i['物料名称']?.trim() === selectedName);
    if (matched.length > 0) return matched;
    if (isCoupon) {
      return [{
        '物料名称': selectedName,
        '颜色': '',
        '可用量': '9999',
        ' 物料编码 ': selectedMaterialPrice['物料代码'] || 'BON-001',
        '规格型号': ''
      }];
    }
    return [];
  }, [inventory, materialCode, selectedMaterialPrice, isCoupon]);

  const getInvKey = (c: InventoryItem, idx: number) => {
    const code = c[' 物料编码 '] || (c as any)['物料编码'];
    return code ? String(code).trim() : `idx-${idx}`;
  };

  // Initialize from initialItems once availableColors is ready
  useEffect(() => {
    if (initialItems && initialItems.length > 0 && availableColors.length > 0) {
      let total = 0;
      const manuals: Record<string, number> = {};
      
      initialItems.forEach(item => {
        total += item.quantity;
        // Find corresponding inventory item to get the key
        const idx = availableColors.findIndex(c => c['颜色'] === item.color);
        if (idx !== -1) {
          const key = getInvKey(availableColors[idx], idx);
          manuals[key] = item.quantity;
        }
      });
      
      setTotalQuantity(total);
      setManualQuantities(manuals);
      if (initialItems[0].unitPrice !== undefined) {
        setManualUnitPrice(initialItems[0].unitPrice);
      }
    }
  }, [availableColors]); // Run when availableColors are ready

  const colorCount = useMemo(() => {
    if (isCoupon) return 0;
    const colors = new Set<string>();
    availableColors.forEach(c => {
      const col = (c['颜色'] || '').trim();
      const realAvailable = getRealTimeStockCount(c);
      if (realAvailable > 0 && col && col !== '-' && col !== '无' && col !== '默认') {
        colors.add(col);
      }
    });
    if (colors.size > 0) return colors.size;
    const hasAnyStock = availableColors.some(c => getRealTimeStockCount(c) > 0);
    return hasAnyStock ? 1 : 0;
  }, [availableColors, isCoupon, todayConsumption, maskStock]);


  const totalAvailable = useMemo(() => {
    if (isCoupon) return 9999;
    return availableColors.reduce((sum, c) => sum + getRealTimeStockCount(c), 0);
  }, [availableColors, todayConsumption, isCoupon]);

  const itemQuantities = useMemo(() => {
    const result: Record<string, number> = {};
    if (!totalQuantity || totalQuantity <= 0) return result;
    
    let manualSum = 0;
    for (const key in manualQuantities) {
      result[key] = manualQuantities[key];
      manualSum += manualQuantities[key];
    }
    
    let remaining = Number(totalQuantity) - manualSum;
    
    const itemsWithKeys = availableColors.map((c, idx) => ({
      ...c,
      _key: getInvKey(c, idx),
      _max: isCoupon ? 9999 : getRealTimeStockCount(c)
    }));

    const activeItems = itemsWithKeys.filter(c => !(c._key in manualQuantities) && c._max > 0);
    
    activeItems.forEach(c => { result[c._key] = 0; });
    
    while (remaining > 0 && activeItems.length > 0) {
      const share = Math.floor(remaining / activeItems.length);
      let distributedThisRound = 0;
      
      if (share > 0) {
        for (let i = activeItems.length - 1; i >= 0; i--) {
          const c = activeItems[i];
          const current = result[c._key];
          const toAdd = Math.min(share, c._max - current);
          
          result[c._key] += toAdd;
          remaining -= toAdd;
          distributedThisRound += toAdd;
          
          if (result[c._key] >= c._max) {
            activeItems.splice(i, 1);
          }
        }
      } else {
        for (let i = 0; i < activeItems.length && remaining > 0; i++) {
          const c = activeItems[i];
          const current = result[c._key];
          
          if (current < c._max) {
            result[c._key] += 1;
            remaining -= 1;
            distributedThisRound += 1;
            
            if (result[c._key] >= c._max) {
              activeItems.splice(i, 1);
              i--;
            }
          }
        }
      }
      if (distributedThisRound === 0) break;
    }
    return result;
  }, [totalQuantity, manualQuantities, availableColors, todayConsumption]);

  const handleManualQuantityChange = (key: string, value: string, maxAvailable: number) => {
    if (value !== '') {
      let numValue = Number(value);
      if (numValue > maxAvailable) return; // Prevent input if greater than available
    }
    const newManual = { ...manualQuantities };
    if (value === '') {
      delete newManual[key];
    } else {
      let numValue = Number(value);
      if (numValue < 0) numValue = 0;
      newManual[key] = numValue;
    }
    setManualQuantities(newManual);
  };

  const getFrenchName = (p: PriceItem | undefined) => {
    if (!p) return '';
    // 强制采用 B 列（物料代码）作为第一优先级法语名称
    return p['物料代码'] || p['法语名'] || p['法语名称'] || p['法语'] || p['Désignation'] || p['Designation'] || p['Nom du produit'] || p['Description'] || '';
  };

  const prevItemsRef = useRef<OrderItem[]>([]);

  useEffect(() => {
    const newItems: OrderItem[] = [];
    availableColors.forEach((c, idx) => {
      const key = getInvKey(c, idx);
      const qty = itemQuantities[key] || 0;
      if (qty > 0) {
        const unitPrice = (manualUnitPrice !== '' && !isNaN(Number(manualUnitPrice))) ? Number(manualUnitPrice) : 0;
        const nameFr = getFrenchName(selectedMaterialPrice);
        newItems.push({
          id: `${materialCode}-${key}`,
          materialCode: materialCode,
          inventoryCode: (c[' 物料编码 '] || (c as any)['物料编码'] || '').trim() || '-',
          specification: c['规格型号'] || '-',
          materialName: isFrench && nameFr ? nameFr : (selectedMaterialPrice?.['物料名称'] || ''),
          color: c['颜色'],
          quantity: qty,
          unitPrice: unitPrice,
          totalPrice: unitPrice * qty
        });
      }
    });

    // Only notify parent if items actually changed
    const prev = prevItemsRef.current;
    if (prev.length === 0 && newItems.length === 0) {
      return;
    }
    const isSame = prev.length === newItems.length && prev.every((p, i) => {
      const n = newItems[i];
      return p.id === n.id && p.quantity === n.quantity && p.unitPrice === n.unitPrice && p.materialName === n.materialName;
    });
    if (!isSame) {
      prevItemsRef.current = newItems;
      onItemsChange(materialCode, newItems);
    }
  }, [itemQuantities, manualUnitPrice, availableColors, materialCode, selectedMaterialPrice, onItemsChange, isFrench]);

  if (!selectedMaterialPrice) return null;

  if (compact) {
    const isActive = (totalQuantity !== '' && totalQuantity > 0);
    return (
      <div 
        style={{
          border: isActive ? '2px solid var(--primary)' : '1px solid var(--border)',
          borderRadius: '14px',
          padding: '12px',
          background: isActive ? '#eff6ff' : 'white',
          transition: 'all 0.2s',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          position: 'relative',
          height: '100%',
          boxShadow: isActive ? '0 4px 6px -1px rgb(0 0 0 / 0.1)' : '0 1px 2px 0 rgb(0 0 0 / 0.05)'
        }}
      >
        <div 
          className="w-full aspect-[16/10] sm:aspect-square max-h-56 sm:max-h-none bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center relative shadow-2xs"
        >
          {selectedMaterialPrice['图片'] ? (
            <img 
              src={selectedMaterialPrice['图片']} 
              alt={selectedMaterialPrice['物料名称']} 
              style={{width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in'}} 
              referrerPolicy="no-referrer" 
              onClick={() => onZoomImage(selectedMaterialPrice['图片'])}
            />
          ) : (
            <span style={{fontSize: '0.7rem', color: '#94a3b8'}}>{isFrench ? 'Pas d\'image' : '无图片'}</span>
          )}
          <div style={{
            position: 'absolute', 
            bottom: '6px', 
            right: '6px', 
            background: isCoupon ? '#d97706' : (totalAvailable <= 0 ? '#ef4444' : 'rgba(255,255,255,0.94)'), 
            padding: '2px 8px', 
            borderRadius: '6px', 
            fontSize: '0.7rem', 
            fontWeight: 'bold', 
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
            color: (isCoupon || totalAvailable <= 0) ? '#ffffff' : (totalAvailable < 100 ? '#ef4444' : 'var(--accent)')
          }}>
            {isCoupon 
              ? (isFrench ? 'Bon Promo' : '优惠券')
              : (totalAvailable <= 0 ? (isFrench ? 'Épuisé' : '售罄') : `${totalAvailable} ${isFrench ? 'Disp' : '库存'}`)}
          </div>
        </div>

        <div style={{
          fontSize: '0.9rem', 
          fontWeight: 700, 
          color: 'var(--text-main)', 
          lineHeight: '1.25', 
          minHeight: '1.4em',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '6px'
        }}>
          <span style={{ flex: 1, minWidth: 0 }}>
            {isFrench && getFrenchName(selectedMaterialPrice) ? getFrenchName(selectedMaterialPrice) : selectedMaterialPrice['物料名称']}
          </span>
          {colorCount > 0 && (
            <span 
              title={isFrench ? `${colorCount} ${colorCount > 1 ? 'couleurs' : 'couleur'}` : `${colorCount}种颜色`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '20px',
                height: '20px',
                padding: '0 3px',
                borderRadius: '9999px',
                border: '1.5px solid #dc2626',
                color: '#dc2626',
                backgroundColor: '#ffffff',
                fontSize: '0.75rem',
                fontWeight: 800,
                lineHeight: 1,
                flexShrink: 0,
                marginTop: '1px'
              }}
            >
              {colorCount}
            </span>
          )}
        </div>

        {/* Customer Level Price Display placed between Image/Name and Total input */}
        <div style={{
          textAlign: 'center',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          color: isCoupon ? '#b45309' : 'var(--primary)',
          fontFamily: 'monospace',
          background: isCoupon ? '#fef3c7' : '#f8fafc',
          padding: '5px 8px',
          borderRadius: '8px',
          border: isCoupon ? '1px dashed #f59e0b' : '1px dashed #cbd5e1'
        }}>
          CFA {manualUnitPrice !== '' ? Number(manualUnitPrice).toLocaleString() : '-'}
        </div>
        
        {/* Total Input Area */}
        <div style={{marginTop: 'auto'}}>
          <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
            <span style={{fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)'}}>{isFrench ? 'Quantité' : '总量'}:</span>
            <input 
              type="number"
              min="0"
              max={isCoupon ? 9999 : totalAvailable}
              disabled={!isCoupon && totalAvailable <= 0}
              className="theme-input no-spin"
              style={{
                flex: 1,
                padding: '6px 10px',
                fontSize: '0.95rem',
                fontWeight: 'bold',
                borderColor: isActive ? (isCoupon ? '#d97706' : 'var(--primary)') : 'var(--border)',
                textAlign: 'center',
                backgroundColor: (!isCoupon && totalAvailable <= 0) ? '#f8fafc' : 'white',
                cursor: (!isCoupon && totalAvailable <= 0) ? 'not-allowed' : 'text'
              }}
              value={totalQuantity}
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : '';
                if (val !== '' && !isCoupon && val > totalAvailable) return;
                setTotalQuantity(val);
                setManualQuantities({});
              }}
              placeholder={(!isCoupon && totalAvailable <= 0) ? (isFrench ? 'Épuisé' : '售罄') : '0'}
            />
          </div>

          {isActive && (
            <div style={{marginTop: '8px', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '8px'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <span className="text-[10px] text-gray-500 font-medium">
                  {isFrench ? 'Ajuster les couleurs' : '调整颜色'}
                </span>
                <button 
                  onClick={() => setIsExpanded(!isExpanded)}
                  style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: 'var(--primary)',
                    color: 'white',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                >
                  {isExpanded ? (isFrench ? 'Fermer' : '折叠') : (isFrench ? 'Détails' : '详情')}
                </button>
              </div>

              {isExpanded && (
                <div style={{
                  marginTop: '8px', 
                  maxHeight: '200px', 
                  overflowY: 'auto',
                  border: '1px solid var(--border)',
                  borderRadius: '6px',
                  background: 'white',
                  padding: '4px'
                }}>
                  {availableColors.map((c, idx) => {
                    const key = getInvKey(c, idx);
                    const realAvailable = getRealTimeStockCount(c);
                    const isOutOfStock = realAvailable <= 0;
                    const qty = itemQuantities[key] || '';
                    const isManual = key in manualQuantities;
                    if (realAvailable <= 0 && qty <= 0) return null;
                    return (
                      <div key={key} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', borderBottom: '1px solid #f1f5f9', fontSize: '0.75rem'}}>
                        <span style={{flex: 1, fontWeight: 500}}>{translateColor ? translateColor(c['颜色']) : c['颜色']}</span>
                        <span style={{color: isOutOfStock ? '#ef4444' : '#94a3b8', fontSize: '0.7rem', marginRight: '8px', fontWeight: isOutOfStock ? 'bold' : 'normal'}}>
                          {isOutOfStock ? (isFrench ? 'Épuisé' : '售罄') : `(${realAvailable})`}
                        </span>
                        <input 
                          type="number"
                          min="0"
                          max={realAvailable}
                          disabled={isOutOfStock}
                          style={{
                            width: '56px',
                            padding: '4px',
                            border: '1px solid',
                            borderColor: isManual ? 'var(--primary)' : '#cbd5e1',
                            borderRadius: '4px',
                            textAlign: 'center',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            backgroundColor: isOutOfStock ? '#f1f5f9' : 'white',
                            cursor: isOutOfStock ? 'not-allowed' : 'text'
                          }}
                          value={qty}
                          onChange={(e) => handleManualQuantityChange(key, e.target.value, realAvailable)}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{border: '1px solid var(--border)', borderRadius: '8px', padding: '16px', marginBottom: '16px', background: 'white'}}>
      <div className="product-grid">
        <div className="product-img">
          {selectedMaterialPrice['图片'] ? (
            <img 
              src={selectedMaterialPrice['图片']} 
              alt={isFrench ? "Image produit" : "物料图片"} 
              referrerPolicy="no-referrer" 
              style={{cursor: 'zoom-in'}}
              onClick={() => onZoomImage(selectedMaterialPrice['图片'])}
            />
          ) : (isFrench ? '[Aucune image]' : '[暂无图片]')}
        </div>
        <div>
          <div className="info-label" style={{fontSize: '0.7rem'}}>{isFrench ? `Tarification (${customerLevel})` : `当前级别定价 (${customerLevel}级)`}</div>
          <div className="price-tag" style={{display: 'flex', alignItems: 'center', gap: '4px'}}>
            CFA 
            <input 
              type="number" 
              className="theme-input" 
              style={{padding: '2px 6px', fontSize: '1.2rem', width: '120px', fontWeight: 'bold', color: 'var(--primary)'}} 
              value={manualUnitPrice} 
              onChange={(e) => setManualUnitPrice(e.target.value ? Number(e.target.value) : '')} 
            />
          </div>
          <div className="info-label" style={{
            marginTop: '8px', 
            fontSize: '0.7rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ flex: 1, minWidth: 0 }}>
              {isFrench ? 'Produit' : '物料名称'}: {isFrench && getFrenchName(selectedMaterialPrice) ? getFrenchName(selectedMaterialPrice) : selectedMaterialPrice['物料名称']}
            </span>
            {colorCount > 0 && (
              <span 
                title={isFrench ? `${colorCount} ${colorCount > 1 ? 'couleurs' : 'couleur'}` : `${colorCount}种颜色`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '18px',
                  height: '18px',
                  padding: '0 3px',
                  borderRadius: '9999px',
                  border: '1.5px solid #dc2626',
                  color: '#dc2626',
                  backgroundColor: '#ffffff',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  lineHeight: 1,
                  flexShrink: 0
                }}
              >
                {colorCount}
              </span>
            )}
          </div>
          <div className="info-label" style={{marginTop: '4px', fontSize: '0.7rem'}}>{isFrench ? 'Stock Total' : '库存总数'}: {totalAvailable}</div>
          <div className="info-label" style={{marginTop: '4px', fontSize: '0.7rem'}}>{isFrench ? 'Code' : '物料编码'}: {materialCode}</div>
          <div style={{marginTop: '8px'}}>
            <input 
              type="number" 
              min="0"
              max={totalAvailable}
              className="theme-input no-spin"
              style={{padding: '6px', fontSize: '0.8rem'}}
              value={totalQuantity}
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : '';
                if (val !== '' && val > totalAvailable) return; // Prevent input if greater than total available
                setTotalQuantity(val);
                setManualQuantities({});
              }}
              placeholder={isFrench ? 'Quantité totale' : '输入该物料总数量'}
            />
          </div>
        </div>
      </div>

      <div style={{marginTop: '10px'}}>
        <div className="info-label" style={{marginBottom: '12px', fontWeight: 'bold'}}>{isFrench ? 'Répartition des quantités par couleur' : '颜色数量分配'}</div>
        
        {/* Desktop View Table */}
        <div className="hidden sm:block">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>{isFrench ? 'Couleur' : '颜色'}</th>
                <th>{isFrench ? 'Disponible' : '可用量'}</th>
                <th>{isFrench ? 'Code Inv' : '物料编码'}</th>
                <th>{isFrench ? 'Spec' : '规格型号'}</th>
                <th>{isFrench ? 'Allocation' : '分配数量'}</th>
              </tr>
            </thead>
            <tbody>
              {availableColors.map((c, idx) => {
                const key = getInvKey(c, idx);
                const realAvailable = getRealTimeStockCount(c);
                const isOutOfStock = realAvailable <= 0;
                const qty = itemQuantities[key] || '';
                const isManual = key in manualQuantities;
                const invCode = (c[' 物料编码 '] || (c as any)['物料编码'] || '').trim() || '-';
                const spec = c['规格型号'] || '-';
                const isFullyAllocated = qty !== '' && Number(qty) === realAvailable;
                return (
                  <tr key={key} style={isOutOfStock ? {color: '#ef4444'} : {}}>
                    <td>{translateColor ? translateColor(c['颜色']) : c['颜色']}</td>
                    <td style={isFullyAllocated ? {color: '#ef4444', fontWeight: 'bold'} : {}}>{realAvailable}</td>
                    <td style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>{invCode}</td>
                    <td style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>{spec}</td>
                    <td>
                      <input 
                        type="number"
                        min="0"
                        max={realAvailable}
                        className="theme-input"
                        style={{
                          width: '80px', 
                          padding: '4px', 
                          borderColor: isManual ? 'var(--primary)' : 'var(--border)',
                          backgroundColor: isManual ? '#eff6ff' : 'white'
                        }}
                        value={qty}
                        onChange={(e) => handleManualQuantityChange(key, e.target.value, realAvailable)}
                        disabled={isOutOfStock}
                        placeholder="0"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile View Cards */}
        <div className="sm:hidden grid grid-cols-1 gap-3">
          {availableColors.map((c, idx) => {
            const key = getInvKey(c, idx);
            const realAvailable = getRealTimeStockCount(c);
            const isOutOfStock = realAvailable <= 0;
            const qty = itemQuantities[key] || '';
            const isManual = key in manualQuantities;
            const invCode = (c[' 物料编码 '] || (c as any)['物料编码'] || '').trim() || '-';
            const spec = c['规格型号'] || '-';
            const isFullyAllocated = qty !== '' && Number(qty) === realAvailable;
            
            return (
              <div key={key} className={`p-3 rounded-lg border ${isManual ? 'border-blue-200 bg-blue-50' : 'border-gray-100 bg-white'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-bold text-gray-900">{translateColor ? translateColor(c['颜色']) : c['颜色']}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{invCode} | {spec}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-gray-400 uppercase leading-none mb-1">{isFrench ? 'Dispo' : '可用'}</div>
                    <div className={`text-sm font-bold ${isOutOfStock ? 'text-red-500' : isFullyAllocated ? 'text-red-600' : 'text-gray-700'}`}>
                      {realAvailable}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 text-xs text-gray-500 font-medium">{isFrench ? 'Saisir' : '分配数量'}:</div>
                  <input 
                    type="number"
                    min="0"
                    max={realAvailable}
                    className="theme-input text-center h-10 w-24"
                    value={qty}
                    onChange={(e) => handleManualQuantityChange(key, e.target.value, realAvailable)}
                    disabled={isOutOfStock}
                    placeholder="0"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
