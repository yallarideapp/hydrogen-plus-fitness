// Transcribed from Hydrogen Plus Fitness & Spa’s published women’s timetable.
// Source: https://www.instagram.com/hydrogenplusfitness/p/DhV4rLohoVC/
// Week: 26–31 December 2026 (posted 24 December). All times are local to Irbid (Asia/Amman).
// Categories are browsing filters. No duration or capacity was published.

export type ClassCategory = 'cardio' | 'strength' | 'balance';
export type ScheduleDay = { en: string; ar: string; date: string };
export type ScheduledClass = {
  day: string;
  time: string;
  period: 'AM' | 'PM';
  name: string;
  ar: string;
  coach: string;
  category: ClassCategory;
};

/** The post the week above was read from; every "source" link to the timetable uses it. */
export const scheduleSource = 'https://www.instagram.com/hydrogenplusfitness/p/DhV4rLohoVC/';
export const schedulePublished = '2026-12-24';

export const scheduleDays: ScheduleDay[] = [
  {
    "en": "Saturday",
    "ar": "السبت",
    "date": "2026-12-26"
  },
  {
    "en": "Sunday",
    "ar": "الأحد",
    "date": "2026-12-27"
  },
  {
    "en": "Monday",
    "ar": "الاثنين",
    "date": "2026-12-28"
  },
  {
    "en": "Tuesday",
    "ar": "الثلاثاء",
    "date": "2026-12-29"
  },
  {
    "en": "Wednesday",
    "ar": "الأربعاء",
    "date": "2026-12-30"
  },
  {
    "en": "Thursday",
    "ar": "الخميس",
    "date": "2026-12-31"
  }
];

export const schedule: ScheduledClass[] = [
  {
    "day": "Saturday",
    "time": "10:00",
    "period": "AM",
    "name": "Cycling",
    "ar": "الدراجة",
    "coach": "MARWA",
    "category": "cardio"
  },
  {
    "day": "Saturday",
    "time": "11:00",
    "period": "AM",
    "name": "Core",
    "ar": "تمارين الجذع",
    "coach": "KATIE",
    "category": "strength"
  },
  {
    "day": "Saturday",
    "time": "5:00",
    "period": "PM",
    "name": "Cycling",
    "ar": "الدراجة",
    "coach": "FARAH",
    "category": "cardio"
  },
  {
    "day": "Saturday",
    "time": "6:00",
    "period": "PM",
    "name": "Back & Plank",
    "ar": "الظهر والبلانك",
    "coach": "SARA",
    "category": "strength"
  },
  {
    "day": "Saturday",
    "time": "7:00",
    "period": "PM",
    "name": "Belly Dance",
    "ar": "الرقص الشرقي",
    "coach": "FARAH",
    "category": "cardio"
  },
  {
    "day": "Saturday",
    "time": "8:00",
    "period": "PM",
    "name": "Core",
    "ar": "تمارين الجذع",
    "coach": "SARA",
    "category": "strength"
  },
  {
    "day": "Sunday",
    "time": "10:00",
    "period": "AM",
    "name": "Core",
    "ar": "تمارين الجذع",
    "coach": "MARWA",
    "category": "strength"
  },
  {
    "day": "Sunday",
    "time": "11:00",
    "period": "AM",
    "name": "Tabata",
    "ar": "تاباتا",
    "coach": "FARAH",
    "category": "cardio"
  },
  {
    "day": "Sunday",
    "time": "5:00",
    "period": "PM",
    "name": "Legs",
    "ar": "تمارين الساقين",
    "coach": "KATIE",
    "category": "strength"
  },
  {
    "day": "Sunday",
    "time": "6:00",
    "period": "PM",
    "name": "Tabata",
    "ar": "تاباتا",
    "coach": "SARA",
    "category": "cardio"
  },
  {
    "day": "Sunday",
    "time": "7:00",
    "period": "PM",
    "name": "Belly Dance",
    "ar": "الرقص الشرقي",
    "coach": "ABEER",
    "category": "cardio"
  },
  {
    "day": "Sunday",
    "time": "8:00",
    "period": "PM",
    "name": "Legs",
    "ar": "تمارين الساقين",
    "coach": "KATIE",
    "category": "strength"
  },
  {
    "day": "Monday",
    "time": "10:00",
    "period": "AM",
    "name": "Belly Dance",
    "ar": "الرقص الشرقي",
    "coach": "ABEER",
    "category": "cardio"
  },
  {
    "day": "Monday",
    "time": "11:00",
    "period": "AM",
    "name": "Legs",
    "ar": "تمارين الساقين",
    "coach": "KATIE",
    "category": "strength"
  },
  {
    "day": "Monday",
    "time": "5:00",
    "period": "PM",
    "name": "Abs",
    "ar": "تمارين البطن",
    "coach": "SARA",
    "category": "strength"
  },
  {
    "day": "Monday",
    "time": "6:00",
    "period": "PM",
    "name": "Yoga",
    "ar": "يوغا",
    "coach": "SVITLANA",
    "category": "balance"
  },
  {
    "day": "Monday",
    "time": "7:00",
    "period": "PM",
    "name": "Zumba",
    "ar": "زومبا",
    "coach": "FARAH",
    "category": "cardio"
  },
  {
    "day": "Monday",
    "time": "8:00",
    "period": "PM",
    "name": "Upper Body",
    "ar": "الجزء العلوي من الجسم",
    "coach": "SARA",
    "category": "strength"
  },
  {
    "day": "Tuesday",
    "time": "10:00",
    "period": "AM",
    "name": "Pilates Mat",
    "ar": "بيلاتس مات",
    "coach": "MARWA",
    "category": "balance"
  },
  {
    "day": "Tuesday",
    "time": "11:00",
    "period": "AM",
    "name": "Hips & Abs",
    "ar": "الوركان والبطن",
    "coach": "SARA",
    "category": "strength"
  },
  {
    "day": "Tuesday",
    "time": "5:00",
    "period": "PM",
    "name": "Step",
    "ar": "ستيب",
    "coach": "KATIE",
    "category": "cardio"
  },
  {
    "day": "Tuesday",
    "time": "6:00",
    "period": "PM",
    "name": "Tabata",
    "ar": "تاباتا",
    "coach": "FARAH",
    "category": "cardio"
  },
  {
    "day": "Tuesday",
    "time": "7:00",
    "period": "PM",
    "name": "Inner Thigh",
    "ar": "عضلات الفخذ الداخلية",
    "coach": "KATIE",
    "category": "strength"
  },
  {
    "day": "Tuesday",
    "time": "8:00",
    "period": "PM",
    "name": "Core",
    "ar": "تمارين الجذع",
    "coach": "FARAH",
    "category": "strength"
  },
  {
    "day": "Wednesday",
    "time": "10:00",
    "period": "AM",
    "name": "Zumba",
    "ar": "زومبا",
    "coach": "FARAH",
    "category": "cardio"
  },
  {
    "day": "Wednesday",
    "time": "11:00",
    "period": "AM",
    "name": "Step",
    "ar": "ستيب",
    "coach": "MARWA",
    "category": "cardio"
  },
  {
    "day": "Wednesday",
    "time": "5:00",
    "period": "PM",
    "name": "Tabata",
    "ar": "تاباتا",
    "coach": "SARA",
    "category": "cardio"
  },
  {
    "day": "Wednesday",
    "time": "6:00",
    "period": "PM",
    "name": "Step",
    "ar": "ستيب",
    "coach": "KATIE",
    "category": "cardio"
  },
  {
    "day": "Wednesday",
    "time": "7:00",
    "period": "PM",
    "name": "Belly Dance",
    "ar": "الرقص الشرقي",
    "coach": "ABEER",
    "category": "cardio"
  },
  {
    "day": "Wednesday",
    "time": "8:00",
    "period": "PM",
    "name": "Aerobic",
    "ar": "أيروبيك",
    "coach": "SARA",
    "category": "cardio"
  },
  {
    "day": "Thursday",
    "time": "10:00",
    "period": "AM",
    "name": "Yoga",
    "ar": "يوغا",
    "coach": "SVITLANA",
    "category": "balance"
  },
  {
    "day": "Thursday",
    "time": "11:00",
    "period": "AM",
    "name": "Cycling",
    "ar": "الدراجة",
    "coach": "FARAH",
    "category": "cardio"
  },
  {
    "day": "Thursday",
    "time": "5:00",
    "period": "PM",
    "name": "Full Body",
    "ar": "تمارين الجسم بالكامل",
    "coach": "KATIE",
    "category": "strength"
  },
  {
    "day": "Thursday",
    "time": "6:00",
    "period": "PM",
    "name": "Hips & Abs",
    "ar": "الوركان والبطن",
    "coach": "SARA",
    "category": "strength"
  },
  {
    "day": "Thursday",
    "time": "7:00",
    "period": "PM",
    "name": "Abs",
    "ar": "تمارين البطن",
    "coach": "KATIE",
    "category": "strength"
  }
];

// The published timetable is one week. Treat it as a weekly template: each day gets its next date
// on or after "today" (Amman), so the site always shows today and the coming days. A day whose date
// is already today or later (e.g. a newer week entered in the admin) is kept as it is.
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function ammanToday(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
export function rollDays(days: ScheduleDay[], today: string): ScheduleDay[] {
  const t = new Date(`${today}T12:00:00Z`);
  const rolled = days.map((d) => {
    if (d.date >= today) return d;
    const wd = WEEKDAYS.indexOf(d.en);
    if (wd < 0) return d;
    const next = new Date(t); next.setUTCDate(t.getUTCDate() + ((wd - t.getUTCDay() + 7) % 7));
    return { ...d, date: next.toISOString().slice(0, 10) };
  });
  return rolled.sort((a, b) => a.date.localeCompare(b.date));
}
