interface Props {
  inventoryValue: number;
  resellerOutstanding: number;
  supplierPayable: number;
  todaysSales: number;
}

export function KpiCards({ inventoryValue, resellerOutstanding, supplierPayable, todaysSales }: Props) {
  const items = [
    { label: 'Total Inventory Value', value: inventoryValue },
    { label: 'Reseller Outstanding', value: resellerOutstanding },
    { label: 'Supplier Payable', value: supplierPayable },
    { label: "Today's Sales", value: todaysSales }
  ];

  return (
    <section className="grid">
      {items.map((item) => (
        <article className="card" key={item.label}>
          <p>{item.label}</p>
          <div className="kpi-value">₹{item.value.toLocaleString()}</div>
        </article>
      ))}
    </section>
  );
}
