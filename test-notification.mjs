import mongoose from 'mongoose';
import { config } from './server/src/config/env.js';
import { Notification } from './server/src/models/Notification.js';
import { sendEmail } from './server/src/services/email.service.js';
import { sendWhatsApp } from './server/src/services/whatsapp.service.js';

async function test() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');
  console.log('Notification delivery mode:', config.notificationDeliveryMode);
  console.log('Resend API key present:', !!config.resend.apiKey);
  console.log('WhatsApp access token present:', !!config.whatsapp.accessToken);
  
  try {
    const emailResult = await sendEmail({
      to: 'test@example.com',
      type: 'welcome',
      name: 'Test User',
      subject: 'Test'
    });
    console.log('Email result:', JSON.stringify(emailResult));
  } catch (err) {
    console.error('Email error:', err.message);
  }
  
  try {
    const waResult = await sendWhatsApp({
      to: '919876543212',
      templateName: 'order_updates',
      body: 'Test message'
    });
    console.log('WhatsApp result:', JSON.stringify(waResult));
  } catch (err) {
    console.error('WhatsApp error:', err.message);
  }
  
  await mongoose.disconnect();
}

test().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
