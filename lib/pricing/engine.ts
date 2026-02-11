import type { CustomerType, PriceComputation } from '@/lib/types/domain';

interface PricingInput {
  customerType: CustomerType;
  quantity: number;
  basePricePer100: number;
  printingCostPer100: number;
  profitMarginPer100?: number;
  manualTotalPrice?: number | null;
}

export function calculateSalePrice(input: PricingInput): PriceComputation {
  const margin = input.profitMarginPer100 ?? 0;
  const baseUnitPrice = input.basePricePer100 / 100;
  const printingUnitPrice = input.printingCostPer100 / 100;
  const marginUnitPrice = margin / 100;

  const rawBaseSubtotal = baseUnitPrice * input.quantity;
  let discountPercentage = 0;
  if (input.customerType === 'RESELLER' && input.basePricePer100 > 1500 && input.quantity >= 100) {
    discountPercentage = 10;
  }

  const discountAmount = (rawBaseSubtotal * discountPercentage) / 100;
  const effectiveBase = rawBaseSubtotal - discountAmount;
  const printingSubtotal = printingUnitPrice * input.quantity;
  const marginSubtotal = marginUnitPrice * input.quantity;
  const computedTotal = effectiveBase + printingSubtotal + marginSubtotal;

  const finalTotal = input.manualTotalPrice ?? computedTotal;

  return {
    quantity: input.quantity,
    customerType: input.customerType,
    baseUnitPrice,
    printingUnitPrice,
    marginUnitPrice,
    discountPercentage,
    discountAmount,
    effectiveUnitPrice: finalTotal / input.quantity,
    totalPrice: finalTotal,
    manualOverride: input.manualTotalPrice !== null && input.manualTotalPrice !== undefined
  };
}
