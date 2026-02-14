import { Room, TimeSlot } from "./types";

export const ROOMS: Room[] = [
  {
    id: "flow-zone",
    name: "The Flow Zone",
    subtitle: "منطقه تمرکز عمیق و سکوت مطلق 🤫",
    seats: 3,
    rules: [
      {
        icon: "🤫",
        title: "سکوت، قانون اول است",
        description:
          "اینجا کتابخانه است، نه کافه. لطفاً مطلقاً صحبت نکنید.",
      },
      {
        icon: "📵",
        title: "جلسه و تماس ممنوع",
        description:
          "حتی با هدفون. برای دیلی، سینک یا تماس، از اتاق جلسات استفاده کنید.",
      },
      {
        icon: "⏳",
        title: "حداکثر ۲ ساعت پیوسته",
        description:
          "این فضا اشتراکی است. لطفاً پس از ۲ ساعت، فضا را به همکار بعدی بدهید.",
      },
      {
        icon: "💻",
        title: "فقط کد بزنید و خلق کنید",
        description:
          "شبکه‌های اجتماعی و استراحت را بیرون از این اتاق انجام دهید.",
      },
    ],
    footer: "Tech Department • Productivity First",
  },
];

export const TIME_SLOTS: TimeSlot[] = [
  { index: 0, label: "۹-۱۱", startHour: 9, endHour: 11 },
  { index: 1, label: "۱۱-۱۳", startHour: 11, endHour: 13 },
  { index: 2, label: "۱۳-۱۵", startHour: 13, endHour: 15 },
  { index: 3, label: "۱۵-۱۷", startHour: 15, endHour: 17 },
  { index: 4, label: "۱۷-۱۹", startHour: 17, endHour: 19 },
];

export const PERSIAN_DAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنج‌شنبه",
  "جمعه",
];

export const SEAT_COLORS = [
  "bg-teal-500",
  "bg-sky-500",
  "bg-violet-500",
];
