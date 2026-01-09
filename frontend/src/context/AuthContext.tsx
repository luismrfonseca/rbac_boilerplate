"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useRouter } from 'next/navigation';

interface User {
    sub: string;
    org: string;
    email: string;
    roles: string[];
    permissions: string[];
}

interface AuthContextType {
    user: User | null;
    login: (token: string) => void;
    logout: () => void;
    isLoading: boolean;
    hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    login: () => { },
    logout: () => { },
    isLoading: true,
    hasPermission: () => false,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check if we have a session by hitting /auth/me
        api.get('/auth/me')
            .then(res => {
                setUser(res.data);
            })
            .catch(() => {
                setUser(null);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    const login = (userData: any) => {
        // Note: userData passed here is the user object from the login/register response
        // The cookie is already set by the browser
        setUser(userData);
        router.push('/dashboard');
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) { /* ignore */ }
        setUser(null);
        router.push('/login');
    };

    const hasPermission = (permission: string) => {
        if (!user) return false;
        return user.permissions.includes(permission);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading, hasPermission }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
