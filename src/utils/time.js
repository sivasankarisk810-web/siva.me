export function timeInfo() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).formatToParts(now);

  const get = type => parts.find(part => part.type === type)?.value || '';
  const hour24 = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      hourCycle: 'h23',
    }).format(now)
  );

  // Exact requested India (Asia/Kolkata) greeting schedule:
  // 5:00 AM – 11:59 AM: Good Morning!
  // 12:00 PM – 4:59 PM: Good Afternoon!
  // 5:00 PM – 8:59 PM: Good Evening!
  // 9:00 PM – 4:59 AM: Good Night!
  let greeting = 'Good Night!';
  let period = 'night';

  if (hour24 >= 5 && hour24 <= 11) {
    greeting = 'Good Morning!';
    period = 'sunrise';
  } else if (hour24 >= 12 && hour24 <= 16) {
    greeting = 'Good Afternoon!';
    period = 'day';
  } else if (hour24 >= 17 && hour24 <= 20) {
    greeting = 'Good Evening!';
    period = 'sunset';
  } else {
    greeting = 'Good Night!';
    period = 'night';
  }

  return {
    weekday: get('weekday'),
    date: `${get('weekday')}, ${get('month')} ${get('day')}, ${get('year')}`,
    time: `${get('hour').padStart(2, '0')}:${get('minute').padStart(2, '0')}:${get('second').padStart(2, '0')} ${get('dayPeriod').toUpperCase()}`,
    greeting,
    period,
    hour24,
  };
}
