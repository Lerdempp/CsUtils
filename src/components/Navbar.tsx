'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { ShieldCheck, ShieldAlert, LogIn } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { isAdminMode, toggleAdminMode } = useStore();

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoAccent}>CS2</span>Lineups
        </Link>

        <div className={styles.actions}>
          <button
            onClick={toggleAdminMode}
            className={`${styles.adminBtn} ${isAdminMode ? styles.adminActive : ''}`}
            title="Toggle Admin Mode"
          >
            {isAdminMode ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
            <span className={styles.btnText}>
              {isAdminMode ? 'Admin: ON' : 'Admin'}
            </span>
            {isAdminMode && <span className={styles.adminBadge} />}
          </button>

          <button className={styles.loginBtn}>
            <LogIn size={15} />
            <span className={styles.btnText}>Giriş Yap</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
