import { setTimeout as delay } from 'node:timers/promises';
import appointmentEvents from '../events/appointmentEvents.js';

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${appointmentNo}`);
    await delay(2000); // simulates a slow SMS provider
    console.log(`[REMINDER] done  ${new Date().toISOString()} SMS: ${doctorName}, ${date} at ${timeSlot}`);
  } catch (err) {
    console.error('[REMINDER] failed:', err.message); // never crashes the server
  }
});
