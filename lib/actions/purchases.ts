'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export async function createPurchaseAction(formData: FormData) {
  const supabase = createServerSupabase();
  const supplierId = String(formData.get('supplier_id'));
  const cardId = String(formData.get('card_id'));
  const quantity = Number(formData.get('quantity'));
  const invoiceNumber = String(formData.get('invoice_number'));
  const unitCost = Number(formData.get('unit_cost'));
  const totalCost = quantity * unitCost;

  const { error } = await supabase.from('purchases').insert({
    supplier_id: supplierId,
    card_id: cardId,
    quantity,
    invoice_number: invoiceNumber,
    unit_cost: unitCost,
    total_cost: totalCost
  });

  if (error) throw error;

  revalidatePath('/dashboard');
  revalidatePath('/purchases');
}
