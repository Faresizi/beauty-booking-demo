
export const employees = ["Sarah", "Lina", "Amira"];

const STORAGE_KEY = "elora-demo-bookings";

export type Booking = {
  id: string;
  name: string;
  phone: string;
  service: string;
  price: number;
  duration: number;
  employee: string;
  date: string;
  hour: string;
  status: "confirmed" | "cancelled";
};

export function getBookings(): Booking[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveBookings(bookings: Booking[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

export function toMinutes(hour: string) {
  const [hours, minutes] = hour.split(":").map(Number);
  return hours * 60 + minutes;
}

export function isAvailable(
  employee: string,
  date: string,
  hour: string,
  duration: number
) {
  const start = toMinutes(hour);
  const end = start + duration;

  return !getBookings().some((booking) => {
    if (
      booking.employee !== employee ||
      booking.date !== date ||
      booking.status === "cancelled"
    ) {
      return false;
    }

    const existingStart = toMinutes(booking.hour);
    const existingEnd = existingStart + booking.duration;

    return start < existingEnd && end > existingStart;
  });
}

export function availableEmployees(
  date: string,
  hour: string,
  duration: number
) {
  return employees.filter((employee) =>
    isAvailable(employee, date, hour, duration)
  );
}

export function createBooking(
  data: Omit<Booking, "id" | "status">
): Booking | null {
  const available = availableEmployees(
    data.date,
    data.hour,
    data.duration
  );

  const assignedEmployee =
    data.employee === "Sans préférence"
      ? available[0]
      : available.includes(data.employee)
        ? data.employee
        : undefined;

  if (!assignedEmployee) return null;

  const booking: Booking = {
    ...data,
    employee: assignedEmployee,
    id: crypto.randomUUID(),
    status: "confirmed",
  };

  saveBookings([...getBookings(), booking]);

  return booking;
}
