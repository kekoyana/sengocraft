// ============================================================
// SengoCraft - 合成品アイテム定義 (全27種)
// ============================================================

/** 合成品の基本情報 (インベントリ表示用) */
export interface CraftedItemInfo {
  id: string;
  name: string;
  color: string;
  description: string;
}

export const CRAFTED_ITEMS: CraftedItemInfo[] = [
  // 金属加工品
  { id: 'iron-ingot', name: '鉄の延べ棒', color: '#A0A0A0', description: '鍛冶の基本素材' },
  { id: 'copper-ingot', name: '銅の延べ棒', color: '#CD7F32', description: '装飾加工の素材' },
  { id: 'katana', name: '刀', color: '#C0C0C0', description: '武士の魂、大名に人気' },
  { id: 'iron-pot', name: '鉄鍋', color: '#696969', description: '日用品として需要が高い' },
  { id: 'gold-ornament', name: '金細工', color: '#FFD700', description: '豪華な装飾品' },
  { id: 'bronze-mirror', name: '銅鏡', color: '#B8860B', description: '神秘的な鏡' },
  { id: 'fine-katana', name: '名刀', color: '#E8E8E8', description: '最高級の刀剣' },
  // 木工品
  { id: 'lacquerware', name: '漆器', color: '#8B0000', description: '美しい塗りの器' },
  { id: 'wooden-comb', name: '木櫛', color: '#DEB887', description: '日用品の櫛' },
  { id: 'cedar-chest', name: '杉箪笥', color: '#A0522D', description: '高級家具' },
  { id: 'wooden-buddha', name: '木彫仏像', color: '#DAA520', description: '信仰の対象、高価' },
  { id: 'lacquer-box', name: '漆塗りの箱', color: '#800000', description: '宝石箱のような美しさ' },
  // 織物
  { id: 'hemp-cloth', name: '麻布', color: '#C3B091', description: '基本的な布' },
  { id: 'cotton-cloth', name: '綿布', color: '#FAFAD2', description: '柔らかい布' },
  { id: 'indigo-cloth', name: '藍染め布', color: '#191970', description: '美しい藍色の布' },
  { id: 'kimono', name: '着物', color: '#DC143C', description: '色鮮やかな着物' },
  { id: 'silk-brocade', name: '錦織', color: '#FFD700', description: '最高級の織物' },
  // 薬・食料品
  { id: 'herbal-medicine', name: '薬湯', color: '#9ACD32', description: '基本的な薬' },
  { id: 'onigiri', name: 'おにぎり', color: '#F5F5DC', description: 'スタミナ回復 +30' },
  { id: 'dango', name: '団子', color: '#FFE4B5', description: 'スタミナ回復 +15' },
  { id: 'elixir', name: '霊薬', color: '#9370DB', description: '高級な薬' },
  { id: 'preserved-fish', name: '干物', color: '#D2B48C', description: '保存食' },
  { id: 'fine-cuisine', name: '御膳料理', color: '#FF6347', description: '大名への献上品' },
  // 陶磁器
  { id: 'pottery', name: '陶器', color: '#CD853F', description: '基本的な焼き物' },
  { id: 'porcelain', name: '磁器', color: '#F0F8FF', description: '白く美しい磁器' },
  { id: 'tea-bowl', name: '茶碗', color: '#8FBC8F', description: '茶道に使う碗' },
  { id: 'coral-ornament', name: '珊瑚細工', color: '#FF7F50', description: '美しい装飾品' },
  { id: 'pearl-jewelry', name: '真珠の首飾り', color: '#FFFACD', description: '最高級の宝飾品' },
];

/** 合成品IDから情報を取得するマップ */
export const CRAFTED_ITEM_MAP = new Map<string, CraftedItemInfo>(
  CRAFTED_ITEMS.map((item) => [item.id, item])
);
