import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const RolesList = () => {
    const [roles, setRoles] = useState<any[]>([]);
    const { hasPermission } = useAuth();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Both users needed 'roles:manage' generally, or just read access? 
        // Roadmap said 'roles:manage'.
        if (hasPermission('roles:manage')) {
            api.get('/roles').then(res => setRoles(res.data)).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [hasPermission]);

    if (!hasPermission('roles:manage')) return null;

    return (
        <div style={{ marginTop: '2rem' }}>
            <h3>Roles Management</h3>
            {loading ? <p>Loading roles...</p> : (
                <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
                    {roles.map(r => (
                        <li key={r.id} style={{
                            padding: '1rem',
                            marginBottom: '0.5rem',
                            backgroundColor: 'var(--surface)',
                            borderRadius: 'var(--radius)'
                        }}>
                            <strong>{r.name}</strong> - {r.description}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
