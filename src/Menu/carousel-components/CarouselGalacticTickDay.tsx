export interface GalacticTickResult {
  isToday: boolean;
  nextTickDate: Date;
  tickNumber: number;
  yearsUntil: number;
  daysUntil: number;
  totalDaysUntil: number;
  formattedDate: string;
}

const MS_PER_DAY = 86_400_000;

/** Tick 0 = Hans Lippershey's telescope patent filing (2 Oct 1608). */
const EPOCH_UTC = Date.UTC(1608, 9, 2);

/**
 * Mean length of a galactic tick in days.
 *
 * Wikipedia quotes "1.7361 years (633.7 days)", but that number does not
 * reproduce its own table of dates. Fitting 2 Oct 1608 -> 5 Jun 2025
 * (152,187 days over 240 ticks) gives 634.1125 days, which reproduces
 * every date in the table when rounded to the nearest day.
 */
const TICK_INTERVAL_DAYS = 152_187 / 240; // 634.1125

/** Day offset (from the epoch) of tick number n, rounded to a whole day. */
const tickDayOffset = (n: number): number => Math.round(n * TICK_INTERVAL_DAYS);

const startOfUTCDay = (d: Date): number => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

/** Adds whole years in UTC, clamping 29 Feb to 28 Feb in non-leap years. */
function addYearsUTC(ms: number, years: number): number {
  const d = new Date(ms);
  const year = d.getUTCFullYear() + years;
  const month = d.getUTCMonth();
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(d.getUTCDate(), lastDay));
}

/**
 * Finds the next Galactic Tick Day on or after `now` (all calculations in UTC).
 * If today is a tick day, `isToday` is true and the result is today's tick.
 */
function getNextGalacticTick(now: Date = new Date()): GalacticTickResult {
  const todayMs = startOfUTCDay(now);
  const todayOffset = Math.round((todayMs - EPOCH_UTC) / MS_PER_DAY);

  // Start at floor(offset / interval): the previous tick can never be >= today.
  let n = Math.max(0, Math.floor(todayOffset / TICK_INTERVAL_DAYS));
  while (tickDayOffset(n) < todayOffset) n++;

  const tickMs = EPOCH_UTC + tickDayOffset(n) * MS_PER_DAY;
  const totalDaysUntil = Math.round((tickMs - todayMs) / MS_PER_DAY);

  // Calendar breakdown: whole years, then remaining days.
  let yearsUntil = new Date(tickMs).getUTCFullYear() - new Date(todayMs).getUTCFullYear();
  while (yearsUntil > 0 && addYearsUTC(todayMs, yearsUntil) > tickMs) yearsUntil--;
  const daysUntil = Math.round((tickMs - addYearsUTC(todayMs, yearsUntil)) / MS_PER_DAY);

  const nextTickDate = new Date(tickMs);
  return {
    isToday: totalDaysUntil === 0,
    nextTickDate,
    tickNumber: n,
    yearsUntil,
    daysUntil,
    totalDaysUntil,
    formattedDate: new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(nextTickDate)
  };
}

export default function CarouselGalacticTickDay() {
  const { isToday, yearsUntil, daysUntil, tickNumber, formattedDate } = getNextGalacticTick();

  if (isToday) {
    return (
      <div className="galactic-tick-day">
        <h2>It's Galactic Tick Day!</h2>
        <p>
          Happy Galactic Tick Day! We achieved something great: the Solar System moved around the Milky Way galaxy once
          again!
        </p>
        <a href="https://en.wikipedia.org/wiki/Galactic_Tick_Day" target="_blank">
          Read more about this day.
        </a>
      </div>
    );
  }

  const untilTimeText = `${yearsUntil ? `${yearsUntil} year and` : ''} ${daysUntil} days`;

  return (
    <div className="galactic-tick-day">
      <h2>The next Galactic Tick Day</h2>
      <p>
        <span className="until-time">{untilTimeText}</span>
        <br />
        until the next Galactic Tick Day!
      </p>
      <p>
        <span className="date">{formattedDate}</span>
        <br />
        {tickNumber}. Galactic Tick Day
      </p>
      <a href="https://en.wikipedia.org/wiki/Galactic_Tick_Day" target="_blank">
        Read more about this day.
      </a>
    </div>
  );
}
