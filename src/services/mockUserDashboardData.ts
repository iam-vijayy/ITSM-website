// Mock data for User Dashboard
// All values are dummy/static for frontend-only demonstration

export interface UserMetric {
    id: string;
    title: string;
    value: string;
    trend: {
        value: number;
        label: string;
        isPositive: boolean;
    };
    icon: 'queries' | 'usage' | 'interaction' | 'speed';
}

export interface AIActivity {
    id: string;
    title: string;
    description: string;
    status: 'Completed' | 'In Progress' | 'Urgent';
    timestamp: string;
    icon: 'ticket' | 'script' | 'report' | 'security';
}

export interface SavedResponse {
    id: string;
    title: string;
    preview: string;
    category: 'NETWORK' | 'CLOUD' | 'SECURITY';
    updatedAt: string;
}

export interface SystemService {
    name: string;
    status: string;
    statusType: 'percentage' | 'online' | 'active';
}

export interface SystemStatus {
    overall: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
    services: SystemService[];
}

// User Metrics (Top Cards)
export const MOCK_USER_METRICS: UserMetric[] = [
    {
        id: '1',
        title: 'Total AI Queries',
        value: '1,482',
        trend: {
            value: 12,
            label: 'vs last week',
            isPositive: true,
        },
        icon: 'queries',
    },
    {
        id: '2',
        title: 'AI Usage This Week',
        value: '142.5 hrs',
        trend: {
            value: 8,
            label: 'increase',
            isPositive: true,
        },
        icon: 'usage',
    },
    {
        id: '3',
        title: 'Last AI Interaction',
        value: '10:42 AM',
        trend: {
            value: 0,
            label: '2m ago',
            isPositive: true,
        },
        icon: 'interaction',
    },
    {
        id: '4',
        title: 'Avg. Response Speed',
        value: '0.45s',
        trend: {
            value: 0,
            label: 'OPTIMAL',
            isPositive: true,
        },
        icon: 'speed',
    },
];

// Recent AI Activity
export const MOCK_AI_ACTIVITIES: AIActivity[] = [
    {
        id: '1',
        title: 'Ticket #IT-8492 Analysis',
        description: 'Generated root cause analysis for database latency.',
        status: 'Completed',
        timestamp: '10:42 AM',
        icon: 'ticket',
    },
    {
        id: '2',
        title: 'Automation Script Gen',
        description: 'Created bash script for auto-healing cloud nodes.',
        status: 'In Progress',
        timestamp: '09:15 AM',
        icon: 'script',
    },
    {
        id: '3',
        title: 'SLA Report Generation',
        description: 'Monthly SLA compliance report for Q3 prepared.',
        status: 'Completed',
        timestamp: 'Yesterday',
        icon: 'report',
    },
    {
        id: '4',
        title: 'Security Audit Flag',
        description: 'Flagged unauthorized SSH attempt in EMEA region.',
        status: 'Urgent',
        timestamp: 'Yesterday',
        icon: 'security',
    },
];

// Saved Responses
export const MOCK_SAVED_RESPONSES: SavedResponse[] = [
    {
        id: '1',
        title: 'VPN Troubleshooting',
        preview: '"To resolve VPN connection errors, first verify that the client profile matches..."',
        category: 'NETWORK',
        updatedAt: '4h ago',
    },
    {
        id: '2',
        title: 'Azure Resource Policy',
        preview: '"Compliance policy for tagging resources in the production..."',
        category: 'CLOUD',
        updatedAt: '2d ago',
    },
];

// System Status
export const MOCK_SYSTEM_STATUS: SystemStatus = {
    overall: 'OPTIMAL',
    services: [
        {
            name: 'AI Core Engine',
            status: '99.9%',
            statusType: 'percentage',
        },
        {
            name: 'Redis Cache',
            status: 'Online',
            statusType: 'online',
        },
        {
            name: 'Auth Microservice',
            status: 'Active',
            statusType: 'active',
        },
    ],
};

// Footer Status Info
export const MOCK_FOOTER_STATUS = {
    cacheInfo: 'System Operational | Cache Logic: Redis (TTL 60s)',
    sessionExpiry: '42:15',
    connectionStatus: 'All Microservices Connected',
};
