import cron from 'node-cron';
import { prisma } from '@/lib/prisma';


// Schedule cleanup task to run daily at midnight
export function initChatbotCleanup() {
    cron.schedule('0 0 * * *', async () => {
        try {
            console.log('[Chatbot Cleanup] Running daily cleanup task...');

            const result = await prisma.chatbotMessage.deleteMany({
                where: {
                    expiresAt: {
                        lt: new Date()
                    }
                }
            });

            console.log(`[Chatbot Cleanup] Deleted ${result.count} expired messages`);
        } catch (error) {
            console.error('[Chatbot Cleanup] Error during cleanup:', error);
        }
    });

    console.log('[Chatbot Cleanup] Cleanup cron job initialized (runs daily at midnight)');
}
