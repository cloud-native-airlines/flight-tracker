import { useEffect, useState } from "react";
import { fetchHistory } from "./adsb";
import type { Config, Report } from "./types";

// Fetch the reported track for a selected aircraft's current flight. Refetches when `version`
// changes (e.g. the latest tick id), so the trail grows as new reports arrive.
export function useHistory(
  config: Config,
  runId: string | null,
  aircraftId: string,
  flightId: string | null,
  enabled: boolean,
  version: number,
): Report[] {
  const [track, setTrack] = useState<Report[]>([]);

  useEffect(() => {
    if (!enabled || !runId || !flightId) {
      setTrack([]);
      return;
    }
    const controller = new AbortController();
    fetchHistory(config.adsbBase, runId, aircraftId, flightId, controller.signal)
      .then((reports) => setTrack(reports))
      .catch(() => {
        /* keep the last track on a transient error */
      });
    return () => controller.abort();
  }, [config, runId, aircraftId, flightId, enabled, version]);

  return track;
}
