const styles = {
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    border: '1px solid #e2e8f0',
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 24,
    flexShrink: 0,
  },
  label: { fontSize: 13, color: '#6b7280', fontWeight: 500, marginBottom: 4 },
  value: { fontSize: 22, fontWeight: 700, color: '#1a1a1a' },
  sub: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
};

export default function StatCard({ icon, label, value, sub, color = '#dcfce7', iconBg = '#16a34a' }) {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.iconWrap, background: color }}>
        <span style={{ color: iconBg }}>{icon}</span>
      </div>
      <div>
        <div style={styles.label}>{label}</div>
        <div style={styles.value}>{value}</div>
        {sub && <div style={styles.sub}>{sub}</div>}
      </div>
    </div>
  );
}
