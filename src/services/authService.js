/**
 * MindCare - Auth Service (Local Prototype)
 * Manages local demo session.
 * Cleanly separated to enable drop-in Supabase / Firebase / NextAuth replacement in production.
 */

import { storageService } from './storageService.js';

class AuthService {
  getCurrentUser() {
    return storageService.getUser();
  }

  isAuthenticated() {
    const user = this.getCurrentUser();
    return Boolean(user && user.isLoggedIn);
  }

  async signIn({ email, password }) {
    // Prototype: simulate network delay
    await new Promise(r => setTimeout(r, 300));
    const user = {
      id: 'usr_' + Date.now(),
      name: email.split('@')[0] || 'MindCare Member',
      preferredName: (email.split('@')[0] || 'Friend').replace(/[^a-zA-Z]/g, ''),
      email: email,
      isLoggedIn: true,
      lastLogin: new Date().toISOString()
    };
    storageService.setUser(user);
    window.dispatchEvent(new CustomEvent('mindcare:auth_change', { detail: { user } }));
    return { success: true, user };
  }

  async signUp({ name, preferredName = '', email = '', password = '', ageRange = '', city = '', initialMood = '' }) {
    await new Promise(r => setTimeout(r, 150));
    const cleanName = (name || email.split('@')[0] || 'MindCare Member').trim();
    const cleanPref = (preferredName || cleanName.split(' ')[0] || 'Friend').trim();
    const user = {
      id: 'usr_' + Date.now(),
      name: cleanName,
      preferredName: cleanPref,
      email: email.trim(),
      ageRange: ageRange || '',
      city: (city || '').trim(),
      isLoggedIn: true,
      createdAt: new Date().toISOString()
    };
    const saved = storageService.setUser(user);
    if (!saved) {
      return { success: false, error: 'Could not save local profile.' };
    }
    if (initialMood) {
      storageService.setCurrentMood(initialMood);
    }
    window.dispatchEvent(new CustomEvent('mindcare:auth_change', { detail: { user } }));
    return { success: true, user };
  }

  async signOut() {
    const user = this.getCurrentUser();
    if (user) {
      storageService.setUser({ ...user, isLoggedIn: false });
    }
    window.dispatchEvent(new CustomEvent('mindcare:auth_change', { detail: { user: null } }));
    return { success: true };
  }

  updateProfile(updates) {
    const current = this.getCurrentUser() || {};
    const updated = { ...current, ...updates };
    const saved = storageService.setUser(updated);
    if (saved) {
      window.dispatchEvent(new CustomEvent('mindcare:auth_change', { detail: { user: updated } }));
    }
    return saved;
  }

  loginAsDemo(name = 'Rahul Sharma', preferredName = 'Rahul', city = 'Bengaluru') {
    const user = {
      id: 'demo-user-1',
      name,
      preferredName,
      ageRange: '25-34',
      city,
      isLoggedIn: true,
      createdAt: new Date().toISOString()
    };
    storageService.setUser(user);
    window.dispatchEvent(new CustomEvent('mindcare:auth_change', { detail: { user } }));
    return user;
  }
}

export const authService = new AuthService();
