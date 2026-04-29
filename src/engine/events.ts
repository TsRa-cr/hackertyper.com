export type DashboardEvent = {
  id: string;
  time: string;
  text: string;
  source: "Recon" | "Data" | "Breach" | "System";
};

let eventSequence = 0;

export const eventTime = () =>
  new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());

export const createDashboardEvent = (
  source: DashboardEvent["source"],
  text: string,
): DashboardEvent => ({
  id: `event-${Date.now()}-${eventSequence++}`,
  time: eventTime(),
  source,
  text,
});

export const trimEvents = (events: DashboardEvent[], limit = 20) => events.slice(Math.max(0, events.length - limit));
