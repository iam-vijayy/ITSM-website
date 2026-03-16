export type ManagedUserRole = "user" | "admin";
export type ManagedUserStatus = "active" | "inactive";
export type ManagedSubscriptionStatus = "active" | "expired";

export type ManagedUser = {
    id: string;
    name: string;
    email: string;
    role: ManagedUserRole;
    status: ManagedUserStatus;
    subscription: {
        status: ManagedSubscriptionStatus;
        startDate: string;
        endDate: string;
    };
    createdAt: string;
};

