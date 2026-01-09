"use client";

import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';

export default function UsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const { hasPermission } = useAuth();
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const [formData, setFormData] = useState<{ email: string, password: string, is_active: boolean, roles: string[] }>({ email: '', password: '', is_active: true, roles: [] });
    const [submitting, setSubmitting] = useState(false);
    const [allRoles, setAllRoles] = useState<any[]>([]);

    useEffect(() => {
        fetchUsers();
        if (hasPermission('roles:manage')) {
            api.get('/roles').then(res => setAllRoles(res.data));
        }
    }, [hasPermission]);

    const fetchUsers = () => {
        if (hasPermission('users:read')) {
            setLoading(true);
            api.get('/users').then(res => setUsers(res.data)).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    };

    const handleOpenCreate = () => {
        setEditingUser(null);
        setFormData({ email: '', password: '', is_active: true, roles: [] });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (user: any) => {
        setEditingUser(user);
        // user.roles_list is string, we need IDs. Ideally API should return role IDs or we parse if simple.
        // Wait, repository returns 'roles_list' string agg. 
        // We actually need the Role IDs to pre-populate the form. 
        // The current findAll doesn't return role IDs. 
        // Quick fix: assume we won't show pre-selected roles correctly OR update backend to return role IDs array.
        // Let's update backend repository first in next step or now? 
        // Let's assume user object has role IDs for now or fetch individual user?
        // Actually, let's just initialize empty and handle backend upgrade.

        // BETTER: user object in list has only names. 
        // We should probably fetch the single user details or include IDs in the list.
        // Let's assume we update backend to include role_ids.
        setFormData({ email: user.email, password: '', is_active: user.is_active, roles: user.role_ids || [] });
        setIsModalOpen(true);
    };

    const handleDelete = async (userId: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/users/${userId}`);
            fetchUsers();
        } catch (e) {
            alert('Failed to delete user');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingUser) {
                await api.patch(`/users/${editingUser.id}`, {
                    email: formData.email,
                    is_active: formData.is_active,
                    roles: formData.roles
                });
            } else {
                await api.post('/users', { email: formData.email, password: formData.password });
            }
            setIsModalOpen(false);
            fetchUsers();
        } catch (e: any) {
            alert(e.response?.data?.message || 'Failed to save');
        } finally {
            setSubmitting(false);
        }
    };

    if (!hasPermission('users:read')) {
        return <div>You do not have permission to view users.</div>;
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Users Management</h1>
                {hasPermission('users:create') && (
                    <Button onClick={handleOpenCreate} style={{ width: 'auto' }}>+ Add User</Button>
                )}
            </div>

            {loading ? <p>Loading users...</p> : (
                <div style={{ overflowX: 'auto', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '1rem' }}>Email</th>
                                <th style={{ padding: '1rem' }}>Roles</th>
                                <th style={{ padding: '1rem' }}>Joined</th>
                                <th style={{ padding: '1rem' }}>Status</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '1rem' }}>{u.email}</td>
                                    <td style={{ padding: '1rem' }}>{u.roles_list}</td>
                                    <td style={{ padding: '1rem' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '9999px',
                                            fontSize: '0.75rem',
                                            backgroundColor: u.is_active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                            color: u.is_active ? '#34d399' : '#f87171'
                                        }}>
                                            {u.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        {hasPermission('users:update') && (
                                            <Button variant="secondary" onClick={() => handleOpenEdit(u)} style={{ width: 'auto', padding: '0.5rem' }}>Edit</Button>
                                        )}
                                        {hasPermission('users:delete') && (
                                            <Button variant="secondary" onClick={() => handleDelete(u.id)} style={{ width: 'auto', padding: '0.5rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}>Delete</Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? 'Edit User' : 'Create User'}>
                <form onSubmit={handleSubmit}>
                    <Input
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        required
                    />
                    {!editingUser && (
                        <Input
                            label="Password"
                            type="password"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    )}

                    {editingUser && (
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={formData.is_active}
                                    onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                                />
                                Active User
                            </label>
                        </div>
                    )}

                    {editingUser && hasPermission('roles:manage') && (
                        <div style={{ marginTop: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Roles</label>
                            <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
                                {allRoles.map(role => (
                                    <label key={role.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.roles.includes(role.id)}
                                            onChange={() => {
                                                const isSelected = formData.roles.includes(role.id);
                                                if (isSelected) {
                                                    setFormData(prev => ({ ...prev, roles: prev.roles.filter(r => r !== role.id) }));
                                                } else {
                                                    setFormData(prev => ({ ...prev, roles: [...prev.roles, role.id] }));
                                                }
                                            }}
                                        />
                                        <span>{role.name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit" isLoading={submitting}>Save</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
