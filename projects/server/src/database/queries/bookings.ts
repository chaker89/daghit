import type { Booking, BookingStatus } from '@daghit/typings';
import { eq } from 'drizzle-orm';
import { getDatabase } from '../connection.js';
import { bookings, type BookingRow } from '../schema/bookings.js';

const toBooking = (booking: BookingRow): Booking => ({
    id: booking.id,
    title: booking.title,
    provider: booking.provider,
    location: booking.location,
    date: booking.date,
    time: booking.time,
    kind: booking.kind,
});

export const getBookings = async (userId: string) => {
    const db = getDatabase();
    const rows = await db.select().from(bookings).where(eq(bookings.userId, userId));
    const result: Record<BookingStatus, Booking[]> = {
        upcoming: [],
        previous: [],
        canceled: [],
    };
    for (const row of rows) {
        if (Object.hasOwn(result, row.status)) {
            result[row.status].push(toBooking(row));
        }
    }
    return result;
};
