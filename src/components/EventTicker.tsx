import { DashboardEvent } from "../engine/events";

type EventTickerProps = {
  events: DashboardEvent[];
};

export function EventTicker({ events }: EventTickerProps) {
  return (
    <section className="event-ticker" aria-label="Global activity log">
      <div className="ticker-title">
        <strong>GLOBAL EVENT BUS</strong>
        <span>last {events.length} events</span>
      </div>
      <div className="ticker-feed">
        {events.map((event) => (
          <div className="ticker-line" key={event.id}>
            <span>[{event.time}]</span>
            <em>{event.source}</em>
            <strong>{event.text}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
