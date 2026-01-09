"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import styles from './Sidebar.module.css';

export const Sidebar = () => {
    const pathname = usePathname();
    const { hasPermission, logout, user } = useAuth();

    const links = [
        { href: '/dashboard', label: 'Dashboard', permission: null }, // Always visible
        { href: '/dashboard/users', label: 'Users', permission: 'users:read' },
        { href: '/dashboard/roles', label: 'Roles', permission: 'roles:manage' },
    ];

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                Boilerplate
            </div>

            <nav className={styles.nav}>
                {links.map(link => {
                    if (link.permission && !hasPermission(link.permission)) return null;

                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`${styles.link} ${isActive ? styles.active : ''}`}
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.footer}>
                <div className={styles.user}>
                    {user?.email}
                </div>
                <button onClick={logout} className={styles.logoutBtn}>
                    Sign Out
                </button>
            </div>
        </aside>
    );
};
