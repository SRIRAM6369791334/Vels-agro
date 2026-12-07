// Sends a test notification to the devices of one customer of the configured database.
// usage: npm run push:test -- <customerId> "Title" "Message"
import 'dotenv/config';

const [customerId, title = 'Test', body = 'Push notification test'] = process.argv.slice(2);

if (!/^[1-9]\d*$/.test(customerId ?? '')) {
  console.error('usage: npm run push:test -- <customerId> "Title" "Message"');
  process.exit(1);
}

const { sendToCustomer } = await import('../services/pushService.js');
const { disconnectPrisma } = await import('../config/prismaClient.js');

const result = await sendToCustomer(customerId, { title, body });
if (!result.configured) {
  console.error('FCM_SERVICE_ACCOUNT_FILE is not set');
} else {
  console.log(`sent=${result.sent} failed=${result.failed} removed=${result.removed}`);
}
await disconnectPrisma();
process.exit(result.configured && result.failed === 0 ? 0 : 1);
