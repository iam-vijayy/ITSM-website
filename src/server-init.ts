// Server initialization file
// Import this file in your server entry point or API route to initialize the chatbot cleanup cron job
import { initChatbotCleanup } from './modules/chatbot/cleanup';

// Initialize cleanup cron job
if (typeof window === 'undefined') {
    // Only run on server side
    initChatbotCleanup();
}
