
export type UserStatus = 'active' | 'inactive';
export type SubscriptionStatus = 'active' | 'expired';
export type UserRole = 'user' | 'admin';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    subscription: {
        status: SubscriptionStatus;
        startDate: string;
        endDate: string;
    };
    subscriptionActive?: boolean; // For backend API compatibility
    createdAt: string;
}

export interface Admin {
    id: string;
    name: string;
    email: string;
    role: 'admin';
    status: 'active';
    subscriptionActive?: boolean; // For backend API compatibility (always true for admins)
    createdAt: string;
}

/**
 * Check if a subscription is expired based on end date
 */
export function isSubscriptionExpired(endDate: string): boolean {
    return new Date(endDate) < new Date();
}

/**
 * Auto-update user status based on subscription expiry
 */
export function normalizeUserStatus(user: User): User {
    const isExpired = isSubscriptionExpired(user.subscription.endDate);

    return {
        ...user,
        status: isExpired ? 'inactive' : user.status,
        subscription: {
            ...user.subscription,
            status: isExpired ? 'expired' : user.subscription.status,
        },
    };
}


// Mock Users Data (Mutable for runtime simulation)
export const MOCK_USERS: User[] = [
    // Primary Test User for Dashboard Demo
    {
        id: 'u0',
        name: 'Alex Rivera',
        email: 'user@ai-itsm.com',
        role: 'user',
        status: 'active',
        subscription: {
            status: 'active',
            startDate: '2025-01-01',
            endDate: '2027-01-01',
        },
        createdAt: '2025-01-01T00:00:00Z',
    },
    {
        id: 'u1',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        role: 'user',
        status: 'active',
        subscription: {
            status: 'active',
            startDate: '2024-01-15',
            endDate: '2026-01-15',
        },
        createdAt: '2024-01-15T10:30:00Z',
    },
    {
        id: 'u2',
        name: 'Michael Chen',
        email: 'michael.chen@company.com',
        role: 'user',
        status: 'active',
        subscription: {
            status: 'active',
            startDate: '2024-03-20',
            endDate: '2026-03-20',
        },
        createdAt: '2024-03-20T14:15:00Z',
    },
    {
        id: 'u3',
        name: 'Emily Davis',
        email: 'emily.davis@company.com',
        role: 'user',
        status: 'inactive',
        subscription: {
            status: 'expired',
            startDate: '2023-06-10',
            endDate: '2025-06-10',
        },
        createdAt: '2023-06-10T09:20:00Z',
    },
    {
        id: 'u4',
        name: 'James Wilson',
        email: 'james.wilson@company.com',
        role: 'user',
        status: 'active',
        subscription: {
            status: 'active',
            startDate: '2024-08-05',
            endDate: '2026-08-05',
        },
        createdAt: '2024-08-05T11:45:00Z',
    },
    {
        id: 'u5',
        name: 'Lisa Martinez',
        email: 'lisa.martinez@company.com',
        role: 'user',
        status: 'inactive',
        subscription: {
            status: 'expired',
            startDate: '2023-11-12',
            endDate: '2025-11-12',
        },
        createdAt: '2023-11-12T16:30:00Z',
    },
    {
        id: 'u6',
        name: 'David Brown',
        email: 'david.brown@company.com',
        role: 'user',
        status: 'active',
        subscription: {
            status: 'active',
            startDate: '2024-09-18',
            endDate: '2026-09-18',
        },
        createdAt: '2024-09-18T13:00:00Z',
    },
    {
        id: 'u7',
        name: 'Jennifer Taylor',
        email: 'jennifer.taylor@company.com',
        role: 'user',
        status: 'active',
        subscription: {
            status: 'active',
            startDate: '2025-01-10',
            endDate: '2027-01-10',
        },
        createdAt: '2025-01-10T10:00:00Z',
    },
    {
        id: 'u8',
        name: 'Robert Anderson',
        email: 'robert.anderson@company.com',
        role: 'user',
        status: 'inactive',
        subscription: {
            status: 'expired',
            startDate: '2023-04-25',
            endDate: '2025-04-25',
        },
        createdAt: '2023-04-25T15:20:00Z',
    },
];

// Mock Admins Data (Mutable for runtime simulation)
export const MOCK_ADMINS: Admin[] = [
    // Primary Test Admin for Dashboard Demo
    {
        id: 'a0',
        name: 'Admin User',
        email: 'admin@ai-itsm.com',
        role: 'admin',
        status: 'active',
        createdAt: '2025-01-01T00:00:00Z',
    },
    {
        id: 'a1',
        name: 'Admin Master',
        email: 'admin@itsm-system.com',
        role: 'admin',
        status: 'active',
        createdAt: '2023-01-01T00:00:00Z',
    },
    {
        id: 'a2',
        name: 'System Administrator',
        email: 'sysadmin@itsm-system.com',
        role: 'admin',
        status: 'active',
        createdAt: '2023-01-01T00:00:00Z',
    },
    {
        id: 'a3',
        name: 'Super Admin',
        email: 'superadmin@itsm-system.com',
        role: 'admin',
        status: 'active',
        createdAt: '2023-01-01T00:00:00Z',
    },
];
