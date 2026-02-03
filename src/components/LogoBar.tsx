// src/components/LogoBar.tsx
// 窄边栏 - 只显示 Logo/标题

import React from 'react';

export const LogoBar: React.FC = () => {
  return (
    <div style={styles.container}>
      <div style={styles.logoContainer}>
        <div style={styles.logoText}>C</div>
        <div style={styles.logoText}>l</div>
        <div style={styles.logoText}>a</div>
        <div style={styles.logoText}>u</div>
        <div style={styles.logoText}>d</div>
        <div style={styles.logoText}>e</div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    height: '100%',
    backgroundColor: '#1890ff',
    padding: '20px 0',
    borderRight: '1px solid #0c7cd5'
  },
  logoContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    userSelect: 'none'
  }
};
