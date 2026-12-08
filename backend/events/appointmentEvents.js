import { EventEmitter } from 'node:events';

class AppointmentEvents extends EventEmitter {}

// One shared instance, used by both the route and the listener
export default new AppointmentEvents();
