import bcrypt from 'bcryptjs';
import { users, buses, rides, bookings, payments } from '../models/index.js';
import { config } from '../config/index.js';
import { calculateFare } from '../services/booking.service.js';

const CITY_PAIRS = [
  ['Chennai', 'Bengaluru', 350, 6.5],
  ['Bengaluru', 'Hyderabad', 610, 10],
  ['Chennai', 'Coimbatore', 500, 8],
  ['Mumbai', 'Pune', 150, 3.5],
  ['Delhi', 'Jaipur', 280, 5.5],
  ['Kolkata', 'Bhubaneswar', 440, 7],
  ['Bengaluru', 'Chennai', 350, 6.5],
  ['Pune', 'Mumbai', 150, 3.5],
];

const BUS_TYPES = ['AC Sleeper', 'AC Seater', 'Volvo Multi-Axle', 'Non-AC Sleeper'];
const OPERATORS = [
  { name: 'Ravi Shanmugam', email: 'operator@smartride.test', password: 'Operator@123', company: 'SR Travels' },
  { name: 'Priya Nair', email: 'operator2@smartride.test', password: 'Operator@123', company: 'Nair Express' },
];

const CUSTOMERS = [
  { name: 'Arjun Kumar', email: 'user@smartride.test', password: 'User@123', phone: '9876543210', city: 'Chennai' },
  { name: 'Sneha Iyer', email: 'sneha@smartride.test', password: 'User@123', phone: '9876543211', city: 'Bengaluru' },
  { name: 'Vikram Rao', email: 'vikram@smartride.test', password: 'User@123', phone: '9876543212', city: 'Pune' },
];

function generateSeats(capacity, basePrice) {
  return Array.from({ length: capacity }, (_, index) => {
    const number = index + 1;
    const isUpper = number % 2 === 0;
    return {
      number: String(number),
      type: isUpper ? 'upper' : 'lower',
      price: basePrice + (isUpper ? 50 : 0),
      row: Math.ceil(number / 3),
      column: ['A', 'B', 'C'][index % 3],
    };
  });
}

function departureHour(index) {
  return ['06:30', '09:00', '13:45', '18:30', '21:15', '23:00'][index % 6];
}

export async function seedDatabase({ force = false } = {}) {
  const existingUsers = await users.countDocuments({});
  if (existingUsers > 0 && !force) {
    return { seeded: false, reason: 'data already present' };
  }
  if (force) {
    await Promise.all([
      payments.deleteMany({}), bookings.deleteMany({}), rides.deleteMany({}),
      buses.deleteMany({}), users.deleteMany({}),
    ]);
  }

  const hash = (password) => bcrypt.hash(password, 10);

  const admin = await users.create({
    name: 'Smart Ride Admin',
    email: 'admin@smartride.test',
    password: await hash('Admin@123'),
    phone: '9000000001',
    role: 'admin',
    isVerified: true,
  });

  const operatorDocs = [];
  for (const operator of OPERATORS) {
    operatorDocs.push(await users.create({
      name: operator.name,
      email: operator.email,
      password: await hash(operator.password),
      phone: '9000000002',
      role: 'operator',
      isVerified: true,
      operatorInfo: { companyName: operator.company, licenseNumber: `TN-${Math.floor(Math.random() * 90000 + 10000)}` },
    }));
  }

  const customerDocs = [];
  for (const customer of CUSTOMERS) {
    customerDocs.push(await users.create({
      name: customer.name,
      email: customer.email,
      password: await hash(customer.password),
      phone: customer.phone,
      role: 'customer',
      isVerified: true,
      address: { city: customer.city },
    }));
  }

  const busDocs = [];
  for (let index = 0; index < CITY_PAIRS.length; index += 1) {
    const [from, to, distance, hours] = CITY_PAIRS[index];
    const price = Math.round(400 + distance * 0.7 + (index % 3) * 80);
    busDocs.push(await buses.create({
      operator: String(operatorDocs[index % operatorDocs.length]._id),
      name: `${OPERATORS[index % OPERATORS.length].company} ${['Volvo 9600', 'Scania Multi-Axle', 'Bharat Benz', 'Mercedes Benz', 'Setra Signature', 'Isuzu Elite', 'Volvo B11R', 'Scania K410'][index]}`,
      registrationNumber: `TN${String(10 + index).padStart(2, '0')}AB${String(1000 + index * 137).slice(-4)}`,
      busType: BUS_TYPES[index % BUS_TYPES.length],
      capacity: 36,
      basePrice: price,
      amenities: ['WiFi', 'Charging Point', 'Water Bottle', 'Blanket', 'Live Tracking', 'CCTV'],
      route: { from, to, fromCity: from, toCity: to, distanceKm: distance },
      stops: [
        { name: `${from} Central`, arrival: departureHour(index), distanceKm: 0 },
        { name: `${from} Bypass`, arrival: '07:15', distanceKm: 25 },
        { name: `${to} Highway Stop`, arrival: '12:30', distanceKm: Math.round(distance * 0.7) },
        { name: `${to} Bus Stand`, arrival: '14:00', distanceKm: distance },
      ],
      rating: { average: Number((4.1 + (index % 5) * 0.15).toFixed(1)), count: 120 + index * 37 },
      isActive: true,
    }));
  }

  const rideDocs = [];
  const today = new Date();
  for (let day = 0; day < 7; day += 1) {
    for (let index = 0; index < busDocs.length; index += 1) {
      const bus = busDocs[index];
      const [hour, minute] = departureHour(index + day).split(':').map(Number);
      const departure = new Date(Date.UTC(
        today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + day, hour, minute,
      ));
      const duration = Math.max(3, Math.round(bus.route.distanceKm / 55));
      const arrival = new Date(departure.getTime() + duration * 3_600_000);
      rideDocs.push(await rides.create({
        bus: String(bus._id),
        operator: String(bus.operator),
        departure,
        arrival,
        durationMinutes: duration * 60,
        from: bus.route.from,
        to: bus.route.to,
        boardingPoint: `${bus.route.from} Central`,
        droppingPoint: `${bus.route.to} Bus Stand`,
        stops: bus.stops.map((stop) => stop.name),
        price: bus.basePrice,
        seats: generateSeats(bus.capacity, bus.basePrice),
        totalSeats: bus.capacity,
        status: 'scheduled',
      }));
    }
  }

  // A couple of example confirmed bookings so dashboards and history look real.
  const examples = [
    { rideIndex: 0, customer: 0, seats: ['1', '3'] },
    { rideIndex: 6, customer: 1, seats: ['5'] },
    { rideIndex: 14, customer: 2, seats: ['2', '4', '6'] },
  ];
  for (const example of examples) {
    const ride = rideDocs[example.rideIndex];
    if (!ride) continue;
    const customer = customerDocs[example.customer];
    const selected = example.seats.map((number) => {
      const seat = ride.seats.find((item) => item.number === number);
      return { number: seat.number, type: seat.type, price: seat.price };
    });
    const fare = calculateFare(selected, 'SAVE10');
    const booking = await bookings.create({
      bookingId: `SRDEMO${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      ticketNo: `TKTDEMO${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      user: String(customer._id),
      ride: String(ride._id),
      bus: String(ride.bus),
      operator: String(ride.operator),
      seats: selected,
      passengers: selected.map((seat, index) => ({
        name: index === 0 ? customer.name : `Passenger ${index + 1}`,
        age: 28 + index,
        gender: index % 2 ? 'female' : 'male',
      })),
      from: ride.from,
      to: ride.to,
      boardingPoint: ride.boardingPoint,
      droppingPoint: ride.droppingPoint,
      travelDate: ride.departure,
      ...fare,
      status: 'confirmed',
      paymentStatus: 'paid',
    });
    const payment = await payments.create({
      booking: String(booking._id),
      user: String(customer._id),
      orderId: `ord_demo_${Math.random().toString(36).slice(2, 10)}`,
      provider: 'mock',
      providerOrderId: `order_mock_demo_${Math.random().toString(36).slice(2, 10)}`,
      providerPaymentId: `pay_mock_demo_${Math.random().toString(36).slice(2, 10)}`,
      amount: booking.totalAmount,
      status: 'captured',
      method: 'Mock Card',
      transactions: [{ type: 'capture', amount: booking.totalAmount, status: 'captured', createdAt: new Date() }],
    });
    await bookings.updateById(booking._id, { payment: String(payment._id) });
  }

  console.info(`[seed] admin: admin@smartride.test / Admin@123`);
  console.info(`[seed] operator: operator@smartride.test / Operator@123`);
  console.info(`[seed] customer: user@smartride.test / User@123`);
  console.info(`[seed] created ${busDocs.length} buses, ${rideDocs.length} rides, ${exampleCount()} bookings`);

  return {
    seeded: true,
    adminId: String(admin._id),
    buses: busDocs.length,
    rides: rideDocs.length,
    mode: config.dbMode,
  };
}

function exampleCount() { return 3; }
