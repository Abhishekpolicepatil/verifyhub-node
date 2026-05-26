const VerifyHubClient = require('./index');

// Replace with your developer API key
const client = new VerifyHubClient('YOUR_VERIFYHUB_API_KEY');

async function runDemo() {
  try {
    console.log('⚡ Fetching active services list...');
    const services = await client.getServices();
    const whatsapp = services.find(s => s.slug === 'whatsapp');
    console.log(`✅ WhatsApp Service UUID resolved: ${whatsapp?.id}`);

    console.log('\n⚡ Inspecting active country prices...');
    const prices = await client.getPrices({ serviceId: whatsapp?.id });
    if (prices.length === 0) return console.log('❌ No active pricing catalog found.');
    
    // Choose the cheapest available country route
    const bestRoute = prices[0];
    console.log(`✅ Selected Route: ${bestRoute.country.name} - Price: ₹${bestRoute.price}`);

    console.log('\n⚡ Requesting active phone line allocation...');
    const order = await client.createOrder(bestRoute.serviceId, bestRoute.countryId);
    console.log(`🎉 Line Allocated! Number: ${order.phoneNumber} | Order ID: ${order.id}`);

    console.log('\n⚡ Listening for incoming verification codes (Polling 15s interval)...');
    const interval = setInterval(async () => {
      const status = await client.getOrder(order.id);
      console.log(`[Order Status]: ${status.status}`);
      
      if (status.status === 'COMPLETED' && status.smsCode) {
        console.log(`\n🔑 SUCCESS! Received OTP Code: ${status.smsCode}`);
        console.log(`📜 Full SMS: ${status.rawMessage}`);
        clearInterval(interval);
      } else if (status.status === 'CANCELLED' || status.status === 'EXPIRED') {
        console.log('\n❌ Order was terminated or expired.');
        clearInterval(interval);
      }
    }, 15000);

  } catch (error) {
    console.error('❌ Error executing SDK workflow:', error.message);
  }
}

runDemo();
