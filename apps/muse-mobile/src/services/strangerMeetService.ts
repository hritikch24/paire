import { callFunction } from "./firebase";
import type { DiscoverProfile } from "../types/models";
import type { NewYearPick } from "../data/strangerMeet";

/** What `discoveryIntroduction` (mode "newyear") returns. Nothing here comes from a member who hasn't joined. */
export type StrangerMeetState = {
  state: "off" | "waiting" | "intro" | "matched";
  /** Your own plans (waiting only). */
  picks?: string[];
  city?: string | null;
  /** An introduction: the other adult's card, and only the plans you both picked. */
  profile?: DiscoverProfile;
  shared?: string[];
  ticket?: string;
  accepted?: boolean;
  matchId?: string;
};

export type StrangerMeetAction = "status" | "join" | "check" | "leave" | "pass" | "continue";

/** One call per action; the server owns every rule (window, eligibility, blocks, expiry). */
export function strangerMeet(action: StrangerMeetAction, extra: { city?: string; picks?: NewYearPick[]; ticket?: string } = {}): Promise<StrangerMeetState> {
  return callFunction<StrangerMeetState>("discoveryIntroduction", { mode: "newyear", action, ...extra });
}
