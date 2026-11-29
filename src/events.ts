export enum SS3Event {
  CHRISTMAS = 'Cosmic Christmas'
}

interface EventDescription {
  name: SS3Event;
  menuTitleColor: string;
  menuTitleFontFamily?: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

const events: EventDescription[] = [
  {
    name: SS3Event.CHRISTMAS,
    menuTitleColor: '#ff2c5d',
    menuTitleFontFamily: 'LastChristmasRegular',
    startMonth: 11,
    startDay: 29,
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
  return eventType === getCurrentEvent()?.name;
}

export function printDate(event: EventDescription): string {
  return `${String(event.startMonth).padStart(2, '0')}.${String(event.startDay).padStart(2, '0')}. - ${String(event.endMonth).padStart(2, '0')}.${String(event.endDay).padStart(2, '0')}.`;
}
