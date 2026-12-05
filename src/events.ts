export enum SS3Event {
  CHRISTMAS = 'christmas'
}

interface EventDescription {
  id: SS3Event;
  name: string;
  labelName: string;
  menuTitleColor: string;
  menuTitleFontFamily?: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

const events: EventDescription[] = [
  {
    id: SS3Event.CHRISTMAS,
    name: 'Cosmic Christmas',
    labelName: 'Christmas',
    menuTitleColor: '#ff1f32',
    menuTitleFontFamily: 'ChopinScript',
    startMonth: 12,
    startDay: 6,
    endMonth: 12,
    endDay: 30
  }
];

export function getCurrentEvent(): EventDescription | undefined {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  return events.find(event => {
    const current = month * 100 + day;
    const start = event.startMonth * 100 + event.startDay;
    const end = event.endMonth * 100 + event.endDay;

    if (start <= end) {
      return current >= start && current <= end;
    }

    return current >= start || current <= end;
  });
}

export function isEventActive(eventType: SS3Event): boolean {
  return eventType === getCurrentEvent()?.id;
}

export function getEventDescription(eventId: SS3Event): EventDescription {
  return events.find(event => event.id === eventId)!;
}

export function printEventDate(event: SS3Event | EventDescription): string {
  const description = typeof event === 'object' ? event : getEventDescription(event);

  return `${padDate(description.startMonth)}.${padDate(description.startDay)}. - ${padDate(description.endMonth)}.${padDate(description.endDay)}.`;
}

function padDate(date: number): string {
  return String(date).padStart(2, '0');
}

export function getEventDates(event: SS3Event | EventDescription): { startDate: Date; endDate: Date } {
  const description = typeof event === 'object' ? event : getEventDescription(event);

  const currentYear = new Date().getFullYear();
  const startDate = new Date(currentYear, description.startMonth - 1, description.startDay, 0, 0, 0);
  const endDate = new Date(currentYear, description.endMonth - 1, description.endDay, 23, 59, 59);

  return { startDate, endDate };
}

export function printEventEnd(event: SS3Event | EventDescription): string {
  const description = typeof event === 'object' ? event : getEventDescription(event);

  const now = new Date();
  const currentYear = now.getFullYear();
  const { endDate } = getEventDates(description);

  if (endDate < now) {
    endDate.setFullYear(currentYear + 1);
  }

  const remainingMilliseconds = endDate.getTime() - now.getTime();
  const remainingHours = remainingMilliseconds / (1000 * 60 * 60);

  if (remainingHours <= 0) {
    return 'Event has ended';
  }

  const remainingDays = Math.floor(remainingHours / 24);

  if (remainingDays >= 2) {
    return `${remainingDays} days left`;
  }

  if (remainingHours >= 1) {
    return `${Math.floor(remainingHours)} hours left`;
  }

  return `${Math.floor(remainingHours * 60)} minutes left`;
}

const EVENT_STYLE_ELEMENT_ID = 'event-styles';

export function initEventStyles(): void {
  if (document.getElementById(EVENT_STYLE_ELEMENT_ID)) {
    return;
  }

  const style = document.createElement('style');
  style.id = EVENT_STYLE_ELEMENT_ID;
  let content = '';

  events.forEach(event => {
    content += `.${event.id} {
      color: ${event.menuTitleColor};
      font-family: ${event.menuTitleFontFamily ?? 'inherit'};
    }`;
  });

  style.textContent = content;
  document.head.appendChild(style);
}
