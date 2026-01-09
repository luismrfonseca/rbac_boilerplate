"use client";

import React, { useState, useEffect } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute'; // Still good to keep if used directly, but Layout handles it mostly
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';

// Removed UsersList and RolesList imports as they are now separate pages

export default function DashboardPage() {
    const { user } = useAuth(); // User is handled by layout sidebar mostly, but we can greet here
    const [notes, setNotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchNotes();
        }
    }, [user]);

    const fetchNotes = async () => {
        try {
            const res = await api.get('/notes');
            setNotes(res.data);
        } catch (e) {
            console.error("Failed to fetch notes", e);
        } finally {
            setLoading(false);
        }
    };

    return (
        // ProtectedRoute is wrapping the Layout, so technically redundant here but safe to keep
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.email}</p>
                </div>
                {/* Logout button moved to Sidebar */}
            </header>

            <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.25rem' }}>Your Notes</h2>
                    <Button style={{ width: 'auto' }} onClick={() => alert('TODO: Add Note Modal')}>
                        + New Note
                    </Button>
                </div>

                {loading ? (
                    <p>Loading notes...</p>
                ) : notes.length === 0 ? (
                    <div style={{
                        padding: '3rem',
                        textAlign: 'center',
                        backgroundColor: 'var(--surface)',
                        borderRadius: 'var(--radius)',
                        border: '1px dashed var(--border)'
                    }}>
                        <p style={{ color: 'var(--text-muted)' }}>No notes found. Create your first one!</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                        {notes.map(note => (
                            <div key={note.id} style={{
                                backgroundColor: 'var(--surface)',
                                padding: '1.5rem',
                                borderRadius: 'var(--radius)',
                                border: '1px solid var(--border)'
                            }}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{note.title || 'Untitled'}</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{note.content}</p>
                                <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {new Date(note.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
