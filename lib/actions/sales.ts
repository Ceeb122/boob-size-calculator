'use server';

import { revalidatePath } from 'next/cache';
import { calculateSalePrice } from '@/lib/pricing/engine';
import { createServerSupabase } from '@/lib/supabase/server';

export async function createSaleAction(formData: FormData) {
  const supabase = createServerSupabase();
  const cardId = String(formData.get('card_id'));
  const customerId = String(formData.get('customer_id'));
  const customerType = String(formData.get('customer_type')) as 'RUNNING' | 'RESELLER';
  const quantity = Number(formData.get('quantity'));
  const paymentType = String(formData.get('payment_type')) as 'CASH' | 'CREDIT';
  const manualTotal = formData.get('manual_total') ? Number(formData.get('manual_total')) : null;

  const { data: card, error: cardError } = await supabase
    .from('cards')
    .select('id,base_price_per_100,printing_cost_per_100,current_stock')
    .eq('id', cardId)
    .single();

  if (cardError || !card) throw new Error('Card not found');
  if (card.current_stock < quantity) throw new Error('Insufficient stock');

  const pricing = calculateSalePrice({
    customerType,
    quantity,
    basePricePer100: card.base_price_per_100,
    printingCostPer100: card.printing_cost_per_100,
    manualTotalPrice: manualTotal,
    profitMarginPer100: 0
  });

  const dueAmount = paymentType === 'CREDIT' ? pricing.totalPrice : 0;

  const { data: sale, error: saleError } = await supabase
    .from('sales')
    .insert({ customer_id: customerId, customer_type: customerType, payment_type: paymentType, total_amount: pricing.totalPrice, due_amount: dueAmount })
    .select('id')
    .single();

  if (saleError || !sale) throw saleError || new Error('Unable to create sale');

  const { error: itemError } = await supabase.from('sale_items').insert({
    sale_id: sale.id,
    card_id: cardId,
    quantity,
    unit_price: pricing.effectiveUnitPrice,
    subtotal: pricing.totalPrice,
    discount_percentage: pricing.discountPercentage,
    discount_amount: pricing.discountAmount,
    pricing_breakdown: pricing
  });
  if (itemError) throw itemError;

  revalidatePath('/dashboard');
  revalidatePath('/sales');
}
