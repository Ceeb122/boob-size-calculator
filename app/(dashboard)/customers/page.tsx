import { createServerSupabase } from '@/lib/supabase/server';

export default async function CustomersPage() {
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from('customers')
    .select('id,customer_type,name,shop_name,owner_name,phone,credit_limit,outstanding_balance')
    .order('created_at', { ascending: false });

  return (
    <section className="card">
      <h2>Customers</h2>
      <table className="table">
        <thead>
          <tr><th>Type</th><th>Name</th><th>Phone</th><th>Credit Limit</th><th>Outstanding</th></tr>
        </thead>
        <tbody>
          {data?.map((customer) => (
            <tr key={customer.id}>
              <td>{customer.customer_type}</td>
              <td>{customer.customer_type === 'RUNNING' ? customer.name : `${customer.shop_name} (${customer.owner_name})`}</td>
              <td>{customer.phone}</td>
              <td>₹{customer.credit_limit ?? 0}</td>
              <td>₹{customer.outstanding_balance ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
