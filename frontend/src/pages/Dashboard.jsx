import { useState, useEffect, useCallback } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import StatCard from '../components/StatCard';
import { dashboard } from '../api';

const fmt = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

const periodOptions = [
  { value: 'today', label: 'Today' },
  { value: 'month', label: 'This Month' },
  { value: 'year', label: 'This Year' },
];

const s = {
  page: { maxWidth: 1200 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
  title: { fontSize: 22, fontWeight: 700, color: '#166534' },
  subtitle: { color: '#6b7280', fontSize: 14, marginTop: 2 },
  tabs: { display: 'flex', gap: 6 },
  tab: {
    padding: '7px 16px', borderRadius: 8, border: '1px solid #d1fae5',
    background: '#fff', color: '#374151', fontSize: 13, fontWeight: 500,
    cursor: 'pointer', transition: 'all 0.15s',
  },
  tabActive: { background: '#16a34a', color: '#fff', borderColor: '#16a34a' },
  grid4: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 },
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 20 },
  card: {
    background: '#fff', borderRadius: 12, padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0',
  },
  cardTitle: { fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 },
  profitCard: (positive) => ({
    background: positive ? 'linear-gradient(135deg, #16a34a, #15803d)' : 'linear-gradient(135deg, #dc2626, #b91c1c)',
    borderRadius: 12, padding: '20px 24px', color: '#fff',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    display: 'flex', alignItems: 'center', gap: 16,
  }),
  loading: { textAlign: 'center', padding: '60px 0', color: '#9ca3af', fontSize: 15 },
};

export default function Dashboard() {
  const [period, setPeriod] = useState('today');
  const [summary, setSummary] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [expenseCats, setExpenseCats] = useState([]);
  const [yearlyData, setYearlyData] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sum, daily, monthly, top, cats, yearly] = await Promise.all([
        dashboard.getSummary(period),
        dashboard.getDailySales(),
        dashboard.getMonthly(new Date().getFullYear()),
        dashboard.getTopProducts(),
        dashboard.getExpenseCategories(),
        dashboard.getYearly(),
      ]);
      setSummary(sum.data);
      setDailyData(daily.data);
      setMonthlyData(monthly.data);
      setTopProducts(top.data);
      setExpenseCats(cats.data);
      setYearlyData(yearly.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [period]);

  useEffect(() => { load(); }, [load]);

  if (loading && !summary) return <div style={s.loading}>Loading dashboard...</div>;

  const netPositive = (summary?.net_profit || 0) >= 0;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <div style={s.title}>Dashboard</div>
          <div style={s.subtitle}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
        <div style={s.tabs}>
          {periodOptions.map(p => (
            <button
              key={p.value}
              style={{ ...s.tab, ...(period === p.value ? s.tabActive : {}) }}
              onClick={() => setPeriod(p.value)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div style={s.grid4}>
        <StatCard
          icon="🛒" label="Sales Revenue"
          value={fmt(summary?.sales)}
          sub={`${summary?.sales_count || 0} transactions`}
          color="#dcfce7" iconBg="#16a34a"
        />
        <StatCard
          icon="📦" label="Purchases Cost"
          value={fmt(summary?.purchases)}
          sub={`${summary?.purchases_count || 0} transactions`}
          color="#dbeafe" iconBg="#2563eb"
        />
        <StatCard
          icon="💰" label="Other Income"
          value={fmt(summary?.income)}
          color="#fef9c3" iconBg="#ca8a04"
        />
        <StatCard
          icon="📉" label="Other Expenses"
          value={fmt(summary?.expenses)}
          color="#fee2e2" iconBg="#dc2626"
        />
      </div>

      {/* Net Profit Banner */}
      <div style={{ marginBottom: 24 }}>
        <div style={s.profitCard(netPositive)}>
          <div style={{ fontSize: 36 }}>{netPositive ? '📈' : '📉'}</div>
          <div>
            <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 4 }}>
              Net Profit / Loss ({periodOptions.find(p => p.value === period)?.label})
            </div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{fmt(summary?.net_profit)}</div>
            <div style={{ fontSize: 12, opacity: 0.75 }}>
              Sales + Income − Purchases − Expenses
            </div>
          </div>
        </div>
      </div>

      {/* Daily Sales Chart */}
      <div style={{ ...s.card, marginBottom: 20 }}>
        <div style={s.cardTitle}>Daily Sales vs Purchases (Last 30 Days)</div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={dailyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => '₹' + (v >= 1000 ? (v/1000).toFixed(0)+'k' : v)} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Line type="monotone" dataKey="sales" stroke="#22c55e" strokeWidth={2} dot={false} name="Sales" />
            <Line type="monotone" dataKey="purchases" stroke="#3b82f6" strokeWidth={2} dot={false} name="Purchases" />
            <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} dot={false} name="Expenses" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={s.grid2}>
        {/* Monthly Bar Chart */}
        <div style={s.card}>
          <div style={s.cardTitle}>Monthly Overview ({new Date().getFullYear()})</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => '₹' + (v >= 1000 ? (v/1000).toFixed(0)+'k' : v)} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Bar dataKey="sales" fill="#22c55e" name="Sales" radius={[3,3,0,0]} />
              <Bar dataKey="purchases" fill="#3b82f6" name="Purchases" radius={[3,3,0,0]} />
              <Bar dataKey="expenses" fill="#ef4444" name="Expenses" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products */}
        <div style={s.card}>
          <div style={s.cardTitle}>Top Products This Month</div>
          {topProducts.length === 0 ? (
            <div style={{ color: '#9ca3af', textAlign: 'center', padding: '40px 0' }}>No sales this month yet</div>
          ) : (
            <div>
              {topProducts.map((p, i) => {
                const max = topProducts[0]?.revenue || 1;
                const pct = (p.revenue / max) * 100;
                return (
                  <div key={p.product_name} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{
                          width: 20, height: 20, borderRadius: '50%', background: COLORS[i % COLORS.length],
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff', fontSize: 10, fontWeight: 700, flexShrink: 0
                        }}>{i+1}</span>
                        {p.product_name}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#166534' }}>{fmt(p.revenue)}</span>
                    </div>
                    <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: COLORS[i % COLORS.length], borderRadius: 3,
                        transition: 'width 0.5s ease',
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div style={s.grid2}>
        {/* Expense Categories Pie */}
        <div style={s.card}>
          <div style={s.cardTitle}>Expense Categories This Month</div>
          {expenseCats.length === 0 ? (
            <div style={{ color: '#9ca3af', textAlign: 'center', padding: '40px 0' }}>No expenses this month</div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={expenseCats} dataKey="total" nameKey="category" cx="50%" cy="50%" outerRadius={80}>
                    {expenseCats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, minWidth: 120 }}>
                {expenseCats.map((c, i) => (
                  <div key={c.category} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: '#374151', flex: 1 }}>{c.category}</span>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{fmt(c.total)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Yearly Summary */}
        <div style={s.card}>
          <div style={s.cardTitle}>Yearly Summary</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={yearlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => '₹' + (v >= 1000 ? (v/1000).toFixed(0)+'k' : v)} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Bar dataKey="sales" fill="#22c55e" name="Sales" radius={[3,3,0,0]} />
              <Bar dataKey="expenses" fill="#ef4444" name="Expenses" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
