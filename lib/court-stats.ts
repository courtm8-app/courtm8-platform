export type CourtStatusRow = { status: string };

export type CourtSummary = {
  free: number;
  occupied: number;
  reserved: number;
  total: number;
};

export function summarizeCourts(courts: CourtStatusRow[]): CourtSummary {
  const summary: CourtSummary = {
    free: 0,
    occupied: 0,
    reserved: 0,
    total: courts.length,
  };

  for (const court of courts) {
    if (court.status === "free") summary.free++;
    else if (court.status === "occupied") summary.occupied++;
    else if (court.status === "reserved") summary.reserved++;
  }

  return summary;
}
