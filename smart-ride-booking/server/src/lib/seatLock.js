/**
 * Short-lived seat reservations. Kept in process (single-node demo) and backed
 * by Socket.IO events so all connected clients see the same seat state.
 */
const LOCK_TTL_MS = 8 * 60 * 1000;
const locks = new Map(); // rideId -> Map<seatNumber, {userId, expiresAt, socketId}>

function rideLocks(rideId) {
  if (!locks.has(String(rideId))) locks.set(String(rideId), new Map());
  return locks.get(String(rideId));
}

export function cleanupLocks() {
  const now = Date.now();
  for (const [rideId, seats] of locks.entries()) {
    for (const [number, lock] of seats.entries()) {
      if (lock.expiresAt <= now) seats.delete(number);
    }
    if (seats.size === 0) locks.delete(rideId);
  }
}

const cleanupTimer = setInterval(cleanupLocks, 30_000);
cleanupTimer.unref?.();

export function getLocks(rideId) {
  cleanupLocks();
  return [...rideLocks(rideId).entries()].map(([number, lock]) => ({
    number,
    userId: lock.userId,
    expiresAt: lock.expiresAt,
  }));
}

export function isLockedByOther(rideId, number, userId) {
  const lock = rideLocks(rideId).get(number);
  if (!lock || lock.expiresAt <= Date.now()) return false;
  return String(lock.userId) !== String(userId);
}

export function acquireLocks(rideId, numbers, userId, socketId = '') {
  cleanupLocks();
  const seats = rideLocks(rideId);
  const acquired = [];
  const rejected = [];
  const expiresAt = Date.now() + LOCK_TTL_MS;
  numbers.forEach((number) => {
    const existing = seats.get(number);
    if (existing && existing.expiresAt > Date.now() && String(existing.userId) !== String(userId)) {
      rejected.push(number);
      return;
    }
    seats.set(number, { userId: String(userId), expiresAt, socketId });
    acquired.push(number);
  });
  return { acquired, rejected, expiresAt };
}

export function releaseLocks(rideId, numbers, userId) {
  const seats = rideLocks(rideId);
  const released = [];
  numbers.forEach((number) => {
    const lock = seats.get(number);
    if (lock && (!userId || String(lock.userId) === String(userId))) {
      seats.delete(number);
      released.push(number);
    }
  });
  return released;
}

export function releaseAllForUser(userId, rideId = undefined) {
  const released = [];
  const ids = rideId ? [String(rideId)] : [...locks.keys()];
  ids.forEach((id) => {
    released.push(...releaseLocks(id, [...rideLocks(id).keys()], userId));
  });
  return released;
}

export function releaseBySocket(socketId) {
  const affected = [];
  for (const [rideId, seats] of locks.entries()) {
    for (const [number, lock] of seats.entries()) {
      if (lock.socketId === socketId) {
        seats.delete(number);
        affected.push({ rideId, number });
      }
    }
  }
  return affected;
}

export const LOCK_DURATION_MINUTES = LOCK_TTL_MS / 60_000;
