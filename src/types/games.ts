export type PlatformId = 'nintendo' | 'playstation' | 'xbox' | 'sega-outros';

export type CatalogFilter = 'todos' | 'seminovos' | 'retro' | 'colecionaveis';

export type CompletenessStatus =
  | 'Completo na caixa (CIB)'
  | 'Com caixa original'
  | 'Apenas mídia / cartucho';

export type ConditionLevel = 'Excelente' | 'Muito bom' | 'Bom';

export type CuratorBadge =
  | 'ESCOLHA DA CURADORIA'
  | 'ACHADO RARO'
  | 'ACABOU DE CHEGAR'
  | 'ÓTIMO CUSTO'
  | 'PROMOÇÃO';

export interface GameProduct {
  id: string;
  title: string;
  platformName: string;
  platformId: PlatformId;
  releaseYear: number;
  category: Exclude<CatalogFilter, 'todos'>;
  condition: ConditionLevel;
  conditionLabel: string;
  completeness: CompletenessStatus;
  region: string;
  price: number;
  originalPrice?: number;
  badge?: CuratorBadge;
  isUniqueUnit: boolean;
  inActiveCart?: boolean;
  imageUrl: string;
  gallery?: string[];
  curatorNote: string;
}

export interface ShippingQuote {
  cep: string;
  cityLabel: string;
  method: string;
  price: number;
  days: string;
}

export interface MockUser {
  id: string;
  name: string;
  email: string;
  favoritePlatform: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: GameProduct[];
  subtotal: number;
  shipping: ShippingQuote;
  total: number;
  paymentMethod: 'Pix' | 'Cartão de Crédito' | 'Crédito USJ';
  status: 'Pedido confirmado' | 'Em separação pela curadoria';
}