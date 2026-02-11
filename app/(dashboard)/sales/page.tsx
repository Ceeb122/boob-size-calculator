import { createSaleAction } from '@/lib/actions/sales';
import { createServerSupabase } from '@/lib/supabase/server';

export default async function SalesPage() {
  const supabase = createServerSupabase();
  const [{ data: cards }, { data: customers }, { data: sales }] = await Promise.all([
    supabase.from('cards').select('id,card_number'),
    supabase.from('customers').select('id,customer_type,name,shop_name'),
    supabase.from('sales').select('id,customer_type,payment_type,total_amount,due_amount,sale_date').order('sale_date', { ascending: false }).limit(20)
  ]);

  return (
    <>
      <section className="card">
        <h2>Create Sale</h2>
        <form action={createSaleAction} className="form-grid">
          <select name="customer_type" required>
            <option value="RUNNING">Running Customer</option>
            <option value="RESELLER">Reseller</option>
          </select>
          <select name="customer_id" required>
            {customers?.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.customer_type === 'RUNNING' ? customer.name : customer.shop_name}
              </option>
            ))}
          </select>
          <select name="card_id" required>
            {cards?.map((card) => (
              <option key={card.id} value={card.id}>{card.card_number}</option>
            ))}
          </select>
          <input name="quantity" type="number" placeholder="Quantity" min={1} required />
          <select name="payment_type" required>
            <option value="CASH">Cash</option>
            <option value="CREDIT">Credit</option>
          </select>
          <input name="manual_total" type="number" placeholder="Manual total override (optional)" />
          <button type="submit">Save Sale</button>
        </form>
      </section>

      <section className="card" style={{ marginTop: '1rem' }}>
        <h3>Latest Sales</h3>
        <table className="table">
          <thead><tr><th>Date</th><th>Type</th><th>Payment</th><th>Total</th><th>Due</th></tr></thead>
          <tbody>
            {sales?.map((sale) => (
              <tr key={sale.id}>
                <td>{sale.sale_date}</td>
                <td>{sale.customer_type}</td>
                <td>{sale.payment_type}</td>
                <td>₹{sale.total_amount}</td>
                <td>₹{sale.due_amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
