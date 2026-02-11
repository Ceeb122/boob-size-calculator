import { createServerSupabase } from '@/lib/supabase/server';

export async function getDashboardMetrics() {
  const supabase = createServerSupabase();

  const [inventoryValue, resellerOutstanding, supplierPayable, lowStock, todaysSales] = await Promise.all([
    supabase.from('cards').select('base_price_per_100,current_stock'),
    supabase.from('customers').select('outstanding_balance').eq('customer_type', 'RESELLER'),
    supabase.from('suppliers').select('outstanding_payable'),
    supabase.from('cards').select('card_number,current_stock,category').lte('current_stock', 50).limit(10),
    supabase.from('sales').select('total_amount').gte('sale_date', new Date().toISOString().slice(0, 10))
  ]);

  return {
    inventoryValue:
      inventoryValue.data?.reduce((sum, card) => sum + (card.base_price_per_100 / 100) * card.current_stock, 0) ?? 0,
    resellerOutstanding: resellerOutstanding.data?.reduce((sum, row) => sum + (row.outstanding_balance ?? 0), 0) ?? 0,
    supplierPayable: supplierPayable.data?.reduce((sum, row) => sum + (row.outstanding_payable ?? 0), 0) ?? 0,
    lowStockItems: lowStock.data ?? [],
    todaysSales: todaysSales.data?.reduce((sum, row) => sum + (row.total_amount ?? 0), 0) ?? 0
  };
}
