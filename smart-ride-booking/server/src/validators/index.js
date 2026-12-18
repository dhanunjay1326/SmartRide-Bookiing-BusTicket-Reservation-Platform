import { body, query, param } from 'express-validator';

export const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email address'),
  body('password')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/[0-9]/).withMessage('Password needs a number'),
  body('phone').optional().trim().matches(/^[0-9+\-\s]{7,15}$/).withMessage('Enter a valid phone number'),
  body('role').optional().isIn(['customer', 'operator']).withMessage('Invalid role'),
  body('companyName').optional().trim().isLength({ max: 80 }),
];

export const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email address'),
];

export const resetValidator = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/[0-9]/).withMessage('Password needs a number'),
];

export const searchValidator = [
  query('from').optional().trim().notEmpty().withMessage('From is required'),
  query('to').optional().trim().notEmpty().withMessage('To is required'),
  query('date').optional().isISO8601().withMessage('Date must be YYYY-MM-DD'),
  query('sort').optional().isIn(['price_asc', 'price_desc', 'departure_asc', 'rating_desc']),
];

export const bookingValidator = [
  body('rideId').notEmpty().withMessage('Ride is required'),
  body('seats').isArray({ min: 1, max: 10 }).withMessage('Select 1 to 10 seats'),
  body('seats.*.number').trim().notEmpty().withMessage('Seat number is required'),
  body('passengers').isArray({ min: 1 }).withMessage('Add at least one passenger'),
  body('passengers.*.name').trim().isLength({ min: 2, max: 60 }).withMessage('Passenger name must be 2–60 characters'),
  body('passengers.*.age').optional().isInt({ min: 0, max: 120 }).withMessage('Invalid age'),
  body('passengers.*.gender').optional().isIn(['male', 'female', 'other', '']),
  body('boardingPoint').optional().trim().isLength({ max: 120 }),
  body('droppingPoint').optional().trim().isLength({ max: 120 }),
  body('couponCode').optional().trim().isLength({ max: 30 }),
];

export const paymentVerifyValidator = [
  body('paymentId').notEmpty().withMessage('Payment id is required'),
  body('signature').optional().isString(),
  body('orderId').optional().isString(),
];

export const busValidator = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Bus name is required'),
  body('registrationNumber').trim().isLength({ min: 4, max: 20 }).withMessage('Registration number is required'),
  body('busType').optional().isIn(['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater', 'Volvo Multi-Axle']),
  body('capacity').isInt({ min: 8, max: 80 }).withMessage('Capacity must be between 8 and 80'),
  body('basePrice').isFloat({ min: 1 }).withMessage('Base price must be positive'),
  body('route.from').trim().notEmpty().withMessage('Source is required'),
  body('route.to').trim().notEmpty().withMessage('Destination is required'),
  body('amenities').optional().isArray(),
];

export const rideValidator = [
  body('busId').notEmpty().withMessage('Bus is required'),
  body('departure').isISO8601().withMessage('Valid departure is required'),
  body('arrival').isISO8601().withMessage('Valid arrival is required'),
  body('price').isFloat({ min: 1 }).withMessage('Price must be positive'),
  body('from').trim().notEmpty().withMessage('Source is required'),
  body('to').trim().notEmpty().withMessage('Destination is required'),
];

export const profileValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('phone').optional().trim().matches(/^[0-9+\-\s]{7,15}$/).withMessage('Enter a valid phone number'),
  body('city').optional().trim().isLength({ max: 60 }),
];

export const passwordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/[0-9]/).withMessage('Password needs a number'),
];

export const idParamValidator = [param('id').notEmpty().withMessage('Id is required')];

export const refundValidator = [
  body('reason').optional().trim().isLength({ max: 200 }),
];
