import { createServerSupabase } from '@/lib/supabase/server';

export default async function CardsPage() {
  const supabase = createServerSupabase();
  const { data: cards } = await supabase
    .from('cards')
    .select('id,card_number,category,base_price_per_100,printing_cost_per_100,current_stock,companies(name)')
    .order('created_at', { ascending: false });

  return (
    <section className="card">
      <div className="header">
        <h2>Inventory</h2>
        <button>Add New Card</button>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Card</th><th>Company</th><th>Category</th><th>Base/100</th><th>Print/100</th><th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {cards?.map((card) => (
            <tr key={card.id}>
              <td>{card.card_number}</td>
              <td>{(card.companies as { name: string } | null)?.name ?? '-'}</td>
              <td>{card.category}</td>
              <td>₹{card.base_price_per_100}</td>
              <td>₹{card.printing_cost_per_100}</td>
              <td>{card.current_stock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
