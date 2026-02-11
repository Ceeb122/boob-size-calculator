import { KpiCards } from '@/components/dashboard/kpi-cards';
import { getDashboardMetrics } from '@/lib/queries/dashboard';

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();

  return (
    <>
      <div className="header">
        <h2>Dashboard</h2>
      </div>

      <KpiCards
        inventoryValue={metrics.inventoryValue}
        resellerOutstanding={metrics.resellerOutstanding}
        supplierPayable={metrics.supplierPayable}
        todaysSales={metrics.todaysSales}
      />

      <section className="card" style={{ marginTop: '1rem' }}>
        <h3>Low Stock Items</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Card Number</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {metrics.lowStockItems.map((item) => (
              <tr key={item.card_number}>
                <td>{item.card_number}</td>
                <td>{item.category}</td>
                <td>{item.current_stock}</td>
                <td>
                  <span className="badge-low">Low</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
