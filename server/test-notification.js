import mongoose from 'mongoose';
import { NotificationService } from './src/services/notification.service.js';
import { User, ROLES } from './src/models/User.js';
import { Order, ORDER_STATUS } from './src/models/Order.js';
import { config } from './src/config/env.js';

async function main() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');

  // Clean up
  await User.deleteMany({});
  await Order.deleteMany({});

  // Create admin
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@test.com',
    phone: '9000000001',
    password: 'Admin#2026',
    role: ROLES.ADMIN,
  });
  console.log('Admin created');

  // Create customer
  const customer = await User.create({
    name: 'Test Customer',
    email: 'customer@test.com',
    phone: '9000000002',
    password: 'Customer#2026',
    role: ROLES.CUSTOMER,
  });
  console.log('Customer created');

  // Create order
  const order = await Order.create({
    user: customer._id,
    items: [],
    status: ORDER_STATUS.PENDING,
    statusHistory: [{ status: ORDER_STATUS.PENDING, note: 'Order placed' }],
    subtotal: 100,
    discount: 10,
    delivery: 20,
    tax: 8,
    grandTotal: 118,
    orderNumber: 'TEST-001',
    shippingAddress: {
      ownerName: customer.name,
      businessName: 'Test Store',
      line1: '123 Main St',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      phone: customer.phone,
    },
  });
  console.log('Order created');

  // Test 1: Order Status Update Notification
  console.log('\n--- Test 1: Order Status Update ---');
  try {
    const notif1 = await NotificationService.send({
      type: 'order_status_update',
      recipient: order.user,
      recipientEmail: customer.email,
      recipientPhone: customer.phone,
      relatedOrder: order._id,
      channels: { email: {}, whatsapp: {} },
      subject: `Order Update — #${order.orderNumber}`,
      content: `Your order #${order.orderNumber} is now preparing.`,
      payload: { name: customer.name, orderNumber: order.orderNumber, status: 'preparing' },
    });
    console.log('SUCCESS: Notification created with ID:', notif1._id);
    console.log('Subject:', notif1.subject);
    console.log('Channels.email.subject:', notif1.channels.email?.subject);
  } catch (err) {
    console.error('FAILED:', err.message);
  }

  // Test 2: Password Reset Notification
  console.log('\n--- Test 2: Password Reset ---');
  try {
    const notif2 = await NotificationService.send({
      type: 'password_reset',
      recipient: customer._id,
      recipientEmail: customer.email,
      recipientPhone: customer.phone,
      channels: { email: {}, whatsapp: {} },
      subject: 'Password reset requested by admin',
      content: 'Your password reset link is: token123',
      payload: { name: customer.name },
    });
    console.log('SUCCESS: Notification created with ID:', notif2._id);
    console.log('Subject:', notif2.subject);
    console.log('Channels.email.subject:', notif2.channels.email?.subject);
  } catch (err) {
    console.error('FAILED:', err.message);
  }

  await mongoose.disconnect();
  console.log('\nDone');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
I think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radioI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than notI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic thanI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bringI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four piecesI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four pieces three twentyI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four pieces three twenty a one knoI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four pieces three twenty a one knocking firstI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four pieces three twenty a one knocking first amI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four pieces three twenty a one knocking first am one coI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four pieces three twenty a one knocking first am one cotno lackI think bah, results it residing some most stack and mera share convention rainy cinema two point one aught date of birth nineteen ninety eighty six nineteen eighty six percent understand six three six share this video to everyone fifteenth Agust government of a action disco and matter in and day me whatsapp number fifteen click matter details, personal information hackers keep and if it came down in share shapen skill and please share this video to everyone fifty hashtag platforms input on the sports charge radio better than not basic than full bring four pieces three twenty a one knocking first am one cotno lacks