export type CustomerType = 'RUNNING' | 'RESELLER';
export type CardCategory = 'SIMPLE' | 'FANCY';

export interface Card {
  id: string;
  business_id: string | null;
  card_number: string;
  company_id: string;
  category: CardCategory;
  base_price_per_100: number;
  printing_cost_per_100: number;
  current_stock: number;
  supplier_id: string | null;
  created_at: string;
}

export interface PriceComputation {
  quantity: number;
  customerType: CustomerType;
  baseUnitPrice: number;
  printingUnitPrice: number;
  marginUnitPrice: number;
  discountPercentage: number;
  discountAmount: number;
  effectiveUnitPrice: number;
  totalPrice: number;
  manualOverride: boolean;
}
