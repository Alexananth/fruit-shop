import Sidebar from './Sidebar';

const styles = {
  wrapper: { display: 'flex', minHeight: '100vh' },
  main: {
    marginLeft: 220,
    flex: 1,
    padding: '24px',
    minHeight: '100vh',
    background: '#f0fdf4',
  },
};

export default function Layout({ children }) {
  return (
    <div style={styles.wrapper}>
      <Sidebar />
      <main style={styles.main} className="main-content">
        {children}
      </main>
      <style>{`
        @media (max-width: 768px) {
          .main-content { margin-left: 0 !important; padding: 16px !important; padding-top: 56px !important; }
        }
      `}</style>
    </div>
  );
}
