export const HOST_PIN = "1026";

export function pollKey(episodeId: string, pollId: string) {
  return `${episodeId}:${pollId}`;
}

export function scheduledEnd(date: string, durationMinutes = 90): number {
  // Cairo's DST rules change by year, so resolve the offset for the actual broadcast date.
  const naive = Date.parse(`${date}T19:00:00Z`);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    timeZoneName: "longOffset",
  });
  const offset = formatter
    .formatToParts(new Date(naive))
    .find((p) => p.type === "timeZoneName")?.value;
  const match = offset?.match(/^GMT([+-])(\d{2}):(\d{2})$/);
  if (!match) throw new Error("Unable to determine Cairo time zone offset.");
  const minutes = (Number(match[2]) * 60 + Number(match[3])) * (match[1] === "+" ? 1 : -1);
  return naive - minutes * 60_000 + durationMinutes * 60_000;
}

export function percentage(count: number, voters: number) {
  return voters ? Math.round((count / voters) * 100) : 0;
}
