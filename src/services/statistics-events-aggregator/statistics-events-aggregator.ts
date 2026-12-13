export interface DownloadEvent<TEventName extends string, TPayload extends object | undefined | never> {
  event: TEventName;
  timestamp: number;
  payload?: TPayload;
}

export class StatisticsEventsAggregator<EventType extends string, Payload extends object | undefined | never> {
  private events: DownloadEvent<EventType, Payload>[] = [];

  getEvent(eventName: EventType) {
    return this.events.find((e) => e.event === eventName) ?? null;
  }

  addEvent(event: EventType, payload?: Payload) {
    this.events.push({ event, timestamp: Date.now(), payload });
  }

  getLastEvent() {
    return this.events[this.events.length - 1] ?? null;
  }
}
