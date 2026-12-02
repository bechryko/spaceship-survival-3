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
    startDay: 2,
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

export function printDate(event: SS3Event | EventDescription): string {
  const description = typeof event === 'object' ? event : getEventDescription(event);

  return `${padDate(description.startMonth)}.${padDate(description.startDay)}. - ${padDate(description.endMonth)}.${padDate(description.endDay)}.`;
}

function padDate(date: number): string {
  return String(date).padStart(2, '0');
}
