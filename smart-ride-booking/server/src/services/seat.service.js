import { bookings, rides } from '../models/index.js';
import { getLocks } from '../lib/seatLock.js';

export async function getRideAvailability(rideId) {
  const ride = await rides.findById(rideId);
  if (!ride) return null;
  const reserved = await bookings.find(
    { ride: String(rideId), status: { $in: ['pending', 'confirmed'] } },
    { select: 'seats' },
  );
  const booked = new Set(reserved.flatMap((booking) => (booking.seats || []).map((seat) => seat.number)));
  const locked = new Map(getLocks(rideId).map((lock) => [lock.number, lock.expiresAt]));

  const seats = (ride.seats || []).map((seat) => ({
    ...seat,
    status: booked.has(seat.number) ? 'booked' : locked.has(seat.number) ? 'locked' : 'available',
    lockExpiresAt: locked.get(seat.number) || null,
  }));

  return {
    rideId: String(ride._id),
    total: seats.length,
    available: seats.filter((seat) => seat.status === 'available').length,
    booked: booked.size,
    locked: locked.size,
    seats,
  };
}
