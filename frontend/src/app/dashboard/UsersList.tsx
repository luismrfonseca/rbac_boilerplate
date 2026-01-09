import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const UsersList = () => {
    const [users, setUsers] = useState<any[]>([]);
    const { hasPermission } = useAuth();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (hasPermission('users:read')) {
            api.get('/users').then(res => setUsers(res.data)).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [hasPermission]);

    if (!hasPermission('users:read')) return null;

    return (
        <div style={{ marginTop: '2rem' }}>
            <h3>Users Management</h3>
            {loading ? <p>Loading users...</p> : (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '0.5rem' }}>Email</th>
                            <th style={{ padding: '0.5rem' }}>Roles</th>
                            <th style={{ padding: '0.5rem' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '0.5rem' }}>{u.email}</td>
                                <td style={{ padding: '0.5rem' }}>{u.roles_list}</td>
                                <td style={{ padding: '0.5rem' }}>{u.is_active ? 'Active' : 'Inactive'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};
