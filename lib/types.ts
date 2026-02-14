export interface User {
  id: string;
  name: string;
  createdAt: string;
}

export interface Room {
  id: string;
  name: string;
  subtitle: string;
  seats: number;
  rules: RoomRule[];
  footer: string;
}

export interface RoomRule {
  icon: string;
  title: string;
  description: string;
}

export interface Reservation {
  id: string;
  userId: string;
  userName: string;
  roomId: string;
  date: string;
  slotIndex: number;
  seatIndex: number;
  createdAt: string;
}

export interface TimeSlot {
  index: number;
  label: string;
  startHour: number;
  endHour: number;
}

export interface DayColumn {
  name: string;
  date: string;
  isToday: boolean;
  isPast: boolean;
}

export interface SeatStatus {
  available: boolean;
  reservation: Reservation | null;
  isOwn: boolean;
}

export interface ScheduleCell {
  dayIndex: number;
  slotIndex: number;
  seats: SeatStatus[];
}
