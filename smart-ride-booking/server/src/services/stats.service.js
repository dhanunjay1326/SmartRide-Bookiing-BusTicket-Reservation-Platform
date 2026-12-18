import { bookings, buses, rides, users, payments } from '../models/index.js';

const monthKey = (date) => new Date(date).toISOString().slice(0, 7);

function lastSixMonths() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1));
    return date.toISOString().slice(0, 7);
  });
}

function bucketByMonth(rows, dateField = 'createdAt') {
  const buckets = new Map(lastSixMonths().map((key) => [key, { count: 0, revenue: 0 }]));
  rows.forEach((row) => {
    const key = monthKey(row[dateField] || row.createdAt);
    if (!buckets.has(key)) return;
    const bucket = buckets.get(key);
    bucket.count += 1;
    bucket.revenue += Number(row.totalAmount || row.amount || 0);
  });
  return [...buckets.entries()].map(([month, value]) => ({ month, ...value }));
}

const uniqueCount = (rows) => new Set(rows.map((row) => String(row.user))).size;

export async function adminStats() {
  const [allBookings, allBuses, allRides, allUsers, allPayments] = await Promise.all([
    bookings.find({}),
    buses.find({}),
    rides.find({}),
    users.find({}),
    payments.find({}),
  ]);

  const captured = allPayments.filter((payment) => ['captured', 'refunded'].includes(payment.status));
  const refunded = allPayments.filter((payment) => payment.status === 'refunded');
  const revenue = captured.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const refundTotal = refunded.reduce((sum, payment) => sum + Number(payment.refund?.amount || 0), 0);

  const statusBreakdown = ['pending', 'confirmed', 'cancelled', 'failed'].map((status) => ({
    status,
    count: allBookings.filter((booking) => booking.status === status).length,
  }));

  const routeCounts = new Map();
  allBookings.forEach((booking) => {
    const key = `${booking.from} → ${booking.to}`;
    routeCounts.set(key, (routeCounts.get(key) || 0) + 1);
  });

  const recentBookings = await bookings.find({}, { sort: { createdAt: -1 }, limit: 8, populate: [
    { path: 'user', select: 'name email' },
    { path: 'bus', select: 'name' },
  ] });

  return {
    overview: {
      revenue: revenue - refundTotal,
      grossRevenue: revenue,
      refunds: refundTotal,
      bookings: allBookings.length,
      confirmedBookings: allBookings.filter((booking) => booking.status === 'confirmed').length,
      customers: allUsers.filter((user) => user.role === 'customer').length,
      operators: allUsers.filter((user) => user.role === 'operator').length,
      buses: allBuses.length,
      rides: allRides.length,
      averageBookingValue: allBookings.length ? Math.round(revenue / allBookings.length) : 0,
      occupancy: allRides.length
        ? Math.round((allBookings.filter((booking) => ['confirmed', 'pending'].includes(booking.status)).length /
            Math.max(allRides.length, 1)) * 100)
        : 0,
    },
    revenueTrend: bucketByMonth(captured),
    bookingTrend: bucketByMonth(allBookings),
    statusBreakdown,
    topRoutes: [...routeCounts.entries()]
      .map(([route, count]) => ({ route, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    recentBookings,
  };
}

export async function operatorStats(operatorId) {
  const [allBookings, operatorBuses, operatorRides] = await Promise.all([
    bookings.find({ operator: String(operatorId) }),
    buses.find({ operator: String(operatorId) }),
    rides.find({ operator: String(operatorId) }),
  ]);
  const confirmed = allBookings.filter((booking) => ['confirmed', 'pending'].includes(booking.status));
  const revenue = confirmed.reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0);
  const busIds = new Set(operatorBuses.map((bus) => String(bus._id)));
  const rideIds = new Set(operatorRides.map((ride) => String(ride._id)));

  return {
    overview: {
      revenue,
      bookings: allBookings.length,
      confirmedBookings: allBookings.filter((booking) => booking.status === 'confirmed').length,
      cancelledBookings: allBookings.filter((booking) => booking.status === 'cancelled').length,
      buses: operatorBuses.length,
      rides: operatorRides.length,
      passengers: allBookings.reduce((sum, booking) => sum + (booking.seats?.length || 0), 0),
      uniqueCustomers: uniqueCount(allBookings),
    },
    revenueTrend: bucketByMonth(confirmed),
    bookingTrend: bucketByMonth(allBookings),
    statusBreakdown: ['pending', 'confirmed', 'cancelled', 'failed'].map((status) => ({
      status,
      count: allBookings.filter((booking) => booking.status === status).length,
    })),
    upcomingRides: operatorRides
      .filter((ride) => new Date(ride.departure) > new Date() && ride.status === 'scheduled')
      .sort((a, b) => new Date(a.departure) - new Date(b.departure))
      .slice(0, 6)
      .map((ride) => ({ ...ride, bookedSeats: allBookings
        .filter((booking) => String(booking.ride) === String(ride._id) && ['confirmed', 'pending'].includes(booking.status))
        .reduce((sum, booking) => sum + (booking.seats?.length || 0), 0) })),
    topBuses: operatorBuses.map((bus) => ({
      name: bus.name,
      registrationNumber: bus.registrationNumber,
      bookings: allBookings.filter((booking) => busIds.has(String(booking.bus))).length,
      revenue: allBookings.filter((booking) => busIds.has(String(booking.bus)))
        .reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0),
    })).sort((a, b) => b.bookings - a.bookings).slice(0, 5),
    rideCount: rideIds.size,
  };
}
