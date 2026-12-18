import { repo } from '../lib/store.js';
import { User } from './User.js';
import { Bus } from './Bus.js';
import { Ride } from './Ride.js';
import { Booking } from './Booking.js';
import { Payment } from './Payment.js';

export const users = repo('users', User);
export const buses = repo('buses', Bus);
export const rides = repo('rides', Ride);
export const bookings = repo('bookings', Booking);
export const payments = repo('payments', Payment);

export { User, Bus, Ride, Booking, Payment };
