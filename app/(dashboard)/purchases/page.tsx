import { createPurchaseAction } from '@/lib/actions/purchases';
import { createServerSupabase } from '@/lib/supabase/server';

export default async function PurchasesPage() {
  const supabase = createServerSupabase();
  const [{ data: suppliers }, { data: cards }, { data: purchases }] = await Promise.all([
    supabase.from('suppliers').select('id,name'),
    supabase.from('cards').select('id,card_number'),
    supabase.from('purchases').select('id,invoice_number,quantity,total_cost,purchase_date').order('purchase_date', { ascending: false }).limit(20)
  ]);

  return (
    <>
      <section className="card">
        <h2>Add Stock Purchase</h2>
        <form action={createPurchaseAction} className="form-grid">
          <select name="supplier_id" required>
            {suppliers?.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
            ))}
          </select>
          <select name="card_id" required>
            {cards?.map((card) => (
              <option key={card.id} value={card.id}>{card.card_number}</option>
            ))}
          </select>
          <input name="quantity" type="number" min={1} placeholder="Quantity" required />
          <input name="unit_cost" type="number" min={1} placeholder="Unit cost" required />
          <input name="invoice_number" placeholder="Invoice number" required />
          <button type="submit">Add Purchase</button>
        </form>
      </section>

      <section className="card" style={{ marginTop: '1rem' }}>
        <h3>Recent Purchases</h3>
        <table className="table">
          <thead><tr><th>Date</th><th>Invoice</th><th>Qty</th><th>Total Cost</th></tr></thead>
          <tbody>
            {purchases?.map((purchase) => (
              <tr key={purchase.id}>
                <td>{purchase.purchase_date}</td>
                <td>{purchase.invoice_number}</td>
                <td>{purchase.quantity}</td>
                <td>₹{purchase.total_cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
