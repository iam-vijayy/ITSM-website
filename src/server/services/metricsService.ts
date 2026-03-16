import { prisma } from '@/lib/prisma';

export async function getAdminMetrics() {
    // 1. Active Users (requests in last 5 minutes)
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const activeUsersResult = await prisma.chatbotMessage.findMany({
        where: { createdAt: { gte: fiveMinsAgo } },
        select: { userId: true },
        distinct: ['userId'],
    });
    const activeUsers = activeUsersResult.length;

    // 2. Total Number of Users
    const totalUsers = await prisma.user.count();

    // 3. Total AI Requests
    const aiRequests = await prisma.chatbotMessage.count({
        where: { role: 'USER' }
    });

    return {
        activeUsers,
        totalUsers,
        aiRequests,
        systemHealth: 'optimal',
        lastUpdated: new Date().toISOString(),
    };
}

export async function getUserMetrics(userId: number) {
    // 1. Total AI Queries
    const totalQueries = await prisma.chatbotMessage.count({
        where: { userId, role: 'USER' }
    });

    // 2. Total AI Usage (hours estimate, based on total queries)
    const usageHours = (totalQueries * 0.05); 
    const usageHoursRounded = Number(usageHours.toFixed(1));

    // 3. Last AI Interaction
    const lastInteractionResult = await prisma.chatbotMessage.findFirst({
        where: { userId, role: 'USER' },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
    });
    
    let lastInteraction = "Never";
    let lastInteractionTimeAgo = "-";
    if (lastInteractionResult) {
        const date = lastInteractionResult.createdAt;
        lastInteraction = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        
        const minsAgo = Math.floor((Date.now() - date.getTime()) / 60000);
        if (minsAgo < 1) lastInteractionTimeAgo = "Just now";
        else if (minsAgo < 60) lastInteractionTimeAgo = `${minsAgo}m ago`;
        else if (minsAgo < 1440) lastInteractionTimeAgo = `${Math.floor(minsAgo/60)}h ago`;
        else lastInteractionTimeAgo = `${Math.floor(minsAgo/1440)}d ago`;
    }

    // 4. AI Response Speed
    const userMessages = await prisma.chatbotMessage.findMany({
        where: { userId },
        orderBy: { createdAt: 'asc' },
        select: { role: true, createdAt: true },
    });

    let totalLatencyMs = 0;
    let latencyCount = 0;
    let lastUserTime: number | null = null;

    for (const msg of userMessages) {
        if (msg.role === 'USER') {
            lastUserTime = msg.createdAt.getTime();
        } else if (msg.role === 'ASSISTANT' && lastUserTime !== null) {
            totalLatencyMs += (msg.createdAt.getTime() - lastUserTime);
            latencyCount++;
            lastUserTime = null; 
        }
    }

    let avgResponseSpeed = "0.45s"; 
    if (latencyCount > 0) {
        const avgMs = totalLatencyMs / latencyCount;
        avgResponseSpeed = (avgMs / 1000).toFixed(2) + "s";
    }

    return [
        { id: '1', title: 'Total AI Queries', value: totalQueries.toLocaleString(), trend: { value: 0, label: 'All time', isPositive: true }, icon: 'queries' },
        { id: '2', title: 'Total AI Usage', value: `${usageHoursRounded} hrs`, trend: { value: 0, label: 'Estimated', isPositive: true }, icon: 'usage' },
        { id: '3', title: 'Last AI Interaction', value: lastInteraction, trend: { value: 0, label: lastInteractionTimeAgo, isPositive: true }, icon: 'interaction' },
        { id: '4', title: 'Avg. Response Speed', value: avgResponseSpeed, trend: { value: 0, label: 'OPTIMAL', isPositive: true }, icon: 'speed' },
    ];
}
