export const CITIES = [
  'Chennai', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi', 'Jaipur', 'Coimbatore', 'Kolkata', 'Bhubaneswar',
];

export const BUS_TYPES = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater', 'Volvo Multi-Axle'];

export const AMENITIES = ['WiFi', 'Charging Point', 'Water Bottle', 'Blanket', 'Live Tracking', 'CCTV', 'Reading Light', 'Snacks'];

export const SORT_OPTIONS = [
  { value: 'departure_asc', label: 'Earliest departure' },
  { value: 'price_asc', label: 'Lowest price' },
  { value: 'price_desc', label: 'Highest price' },
  { value: 'rating_desc', label: 'Top rated' },
];

export const DEMO_ACCOUNTS = [
  { role: 'Customer', email: 'user@smartride.test', password: 'User@123', icon: 'customer' },
  { role: 'Operator', email: 'operator@smartride.test', password: 'Operator@123', icon: 'operator' },
  { role: 'Admin', email: 'admin@smartride.test', password: 'Admin@123', icon: 'admin' },
];

export const BOOKING_TABS = [
  { value: 'all', label: 'All bookings' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'pending', label: 'Awaiting payment' },
  { value: 'cancelled', label: 'Cancelled' },
];
