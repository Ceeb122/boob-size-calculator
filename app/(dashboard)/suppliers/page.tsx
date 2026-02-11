import { createServerSupabase } from '@/lib/supabase/server';

export default async function SuppliersPage() {
  const supabase = createServerSupabase();
  const { data } = await supabase.from('suppliers').select('id,name,contact_info,outstanding_payable').order('created_at', { ascending: false });

  return (
    <section className="card">
      <h2>Suppliers</h2>
      <table className="table">
        <thead>
          <tr><th>Name</th><th>Contact</th><th>Outstanding Payable</th></tr>
        </thead>
        <tbody>
          {data?.map((supplier) => (
            <tr key={supplier.id}>
              <td>{supplier.name}</td>
              <td>{supplier.contact_info}</td>
              <td>₹{supplier.outstanding_payable ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
