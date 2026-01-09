"use client";

import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';

export default function RolesPage() {
    const [roles, setRoles] = useState<any[]>([]);
    const { hasPermission } = useAuth();
    const [loading, setLoading] = useState(true);

    const [allPermissions, setAllPermissions] = useState<any[]>([]);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<any>(null);
    const [formData, setFormData] = useState<{ name: string, description: string, permissions: string[] }>({ name: '', description: '', permissions: [] });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchRoles();
        if (hasPermission('permissions:read')) {
            api.get('/permissions').then(res => setAllPermissions(res.data));
        }
    }, [hasPermission]);

    const fetchRoles = () => {
        if (hasPermission('roles:manage')) {
            setLoading(true);
            api.get('/roles').then(res => setRoles(res.data)).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    };

    const handleOpenCreate = () => {
        setEditingRole(null);
        setFormData({ name: '', description: '', permissions: [] });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (role: any) => {
        setEditingRole(role);
        setFormData({ name: role.name, description: role.description || '', permissions: role.permissions || [] });
        setIsModalOpen(true);
    };

    const handlePermissionToggle = (permKey: string) => {
        setFormData(prev => {
            const isSelected = prev.permissions.includes(permKey);
            if (isSelected) {
                return { ...prev, permissions: prev.permissions.filter(p => p !== permKey) };
            } else {
                return { ...prev, permissions: [...prev.permissions, permKey] };
            }
        });
    };

    const handleDelete = async (roleId: string) => {
        if (!confirm('Are you sure? This will remove this role from all users.')) return;
        try {
            await api.delete(`/roles/${roleId}`);
            fetchRoles();
        } catch (e) {
            alert('Failed to delete role');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingRole) {
                await api.patch(`/roles/${editingRole.id}`, formData);
            } else {
                await api.post('/roles', formData);
            }
            setIsModalOpen(false);
            fetchRoles();
        } catch (e: any) {
            alert(e.response?.data?.message || 'Failed to save');
        } finally {
            setSubmitting(false);
        }
    };


    if (!hasPermission('roles:manage')) {
        return <div>You do not have permission to manage roles.</div>;
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Roles Management</h1>
                <Button onClick={handleOpenCreate} style={{ width: 'auto' }}>+ Add Role</Button>
            </div>

            {loading ? <p>Loading roles...</p> : (
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                    {roles.map(r => (
                        <div key={r.id} style={{
                            padding: '1.5rem',
                            backgroundColor: 'var(--surface)',
                            borderRadius: 'var(--radius)',
                            border: '1px solid var(--border)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                        }}>
                            <div>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{r.name}</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{r.description}</p>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
                                <Button variant="secondary" onClick={() => handleOpenEdit(r)} style={{ width: 'auto', padding: '0.5rem 1rem' }}>Edit</Button>
                                <Button variant="secondary" onClick={() => handleDelete(r.id)} style={{ width: 'auto', padding: '0.5rem 1rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}>Delete</Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingRole ? 'Edit Role' : 'Create Role'}>
                <form onSubmit={handleSubmit}>
                    <Input
                        label="Role Name"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                    <Input
                        label="Description"
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                    />

                    <div style={{ marginTop: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Permissions</label>
                        <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
                            {allPermissions.map(perm => (
                                <label key={perm.key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.permissions.includes(perm.key)}
                                        onChange={() => handlePermissionToggle(perm.key)}
                                    />
                                    <span><strong>{perm.key}</strong> - {perm.description}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit" isLoading={submitting}>Save</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
