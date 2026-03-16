
import { User, Admin, MOCK_USERS, MOCK_ADMINS, normalizeUserStatus, UserRole } from './mockUserData';

/**
 * Mock User Service - In-memory state management
 * This service simulates backend operations with local state
 * Easy to replace with real API calls later
 */
class MockUserService {
    private users: User[] = [...MOCK_USERS];
    private admins: Admin[] = [...MOCK_ADMINS];

    /**
     * Get all users with normalized status
     */
    getUsers(): User[] {
        return this.users.map(normalizeUserStatus);
    }

    /**
     * Get all admins
     */
    getAdmins(): Admin[] {
        return [...this.admins];
    }

    /**
     * Get user by ID
     */
    getUserById(id: string): User | undefined {
        const user = this.users.find(u => u.id === id);
        return user ? normalizeUserStatus(user) : undefined;
    }

    /**
     * Add new user or admin
     */
    addUser(data: {
        name: string;
        email: string;
        role: UserRole;
    }): User | Admin {
        const id = `${data.role === 'admin' ? 'a' : 'u'}${Date.now()}`;
        const createdAt = new Date().toISOString();

        if (data.role === 'admin') {
            const newAdmin: Admin = {
                id,
                name: data.name,
                email: data.email,
                role: 'admin',
                status: 'active',
                createdAt,
            };
            this.admins.push(newAdmin);
            return newAdmin;
        } else {
            const newUser: User = {
                id,
                name: data.name,
                email: data.email,
                role: 'user',
                status: 'active',
                subscription: {
                    status: 'active',
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 year from now
                },
                createdAt,
            };
            this.users.push(newUser);
            return newUser;
        }
    }

    /**
     * Disable user (mark as inactive)
     */
    disableUser(id: string): boolean {
        const userIndex = this.users.findIndex(u => u.id === id);
        if (userIndex !== -1) {
            this.users[userIndex] = {
                ...this.users[userIndex],
                status: 'inactive',
            };
            return true;
        }
        return false;
    }

    /**
     * Remove user from system
     */
    removeUser(id: string): boolean {
        const userIndex = this.users.findIndex(u => u.id === id);
        if (userIndex !== -1) {
            this.users.splice(userIndex, 1);
            return true;
        }
        return false;
    }

    /**
     * Reset to default mock data (for testing/demo)
     */
    reset(): void {
        this.users = [...MOCK_USERS];
        this.admins = [...MOCK_ADMINS];
    }
}

// Singleton instance
export const mockUserService = new MockUserService();
