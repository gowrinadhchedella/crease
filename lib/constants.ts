export const PLAYER_ROLES = [
  { value: "batsman", label: "Batsman" },
  { value: "bowler", label: "Bowler" },
  { value: "all_rounder", label: "All-rounder" },
  { value: "wicket_keeper", label: "Wicketkeeper" },
] as const;

export const BATTING_STYLES = [
  { value: "right_handed", label: "Right-handed" },
  { value: "left_handed", label: "Left-handed" },
] as const;

export const BOWLING_STYLES = [
  { value: "fast", label: "Fast" },
  { value: "medium", label: "Medium" },
  { value: "spin", label: "Spin" },
  { value: "other", label: "Other" },
  { value: "none", label: "N/A" },
] as const;

export const SKILL_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "professional", label: "Professional / Experienced" },
] as const;

export const BALL_PREFERENCES = [
  { value: "tennis", label: "Tennis Ball" },
  { value: "leather", label: "Leather Ball" },
  { value: "both", label: "Both" },
] as const;

export const PREFERRED_TIMES = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
  { value: "night", label: "Night" },
] as const;

export const WEEKDAYS = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
] as const;

export const TRAVEL_DISTANCES = [5, 10, 25, 50] as const;

export const MATCH_FORMATS = [
  { value: "t20", label: "T20 (20 overs)" },
  { value: "t10", label: "T10 (10 overs)" },
  { value: "odi", label: "ODI (50 overs)" },
  { value: "custom", label: "Custom" },
] as const;

export const BALL_TYPES = [
  { value: "tennis", label: "Tennis Ball" },
  { value: "leather", label: "Leather Ball" },
] as const;

export const TEAM_SIZE_PRESETS = [5, 7, 8, 11, 15] as const;

export const CREASE_PRO_PRICE_INR = 100;
export const CREASE_PRO_PRICE_PAISE = CREASE_PRO_PRICE_INR * 100;

/** Free-plan monthly caps (calendar month, UTC). Pro = unlimited. */
export const FREE_MATCH_CREATE_LIMIT = 2;
export const FREE_JOIN_REQUEST_LIMIT = 5;

export const FREE_PLAN_FEATURES = [
  "Create a cricket profile",
  "Find players & grounds",
  `Create up to ${FREE_MATCH_CREATE_LIMIT} matches / month`,
  `Send up to ${FREE_JOIN_REQUEST_LIMIT} join requests / month`,
  "Standard place in join queues",
  "Connect with players",
] as const;

export const PRO_PLAN_FEATURES = [
  "Unlimited match creation every month",
  "Unlimited join requests every month",
  "Priority placement in match join queues",
  "Higher visibility in player discovery",
  "Pro badge on your profile",
  "Early access feel for nearby match discovery",
  "Navigate to grounds with one tap",
] as const;

export const NOTIFICATION_LABELS: Record<string, string> = {
  join_request_received: "New join request",
  join_request_accepted: "Join request accepted",
  join_request_rejected: "Join request declined",
  join_request_sent: "Join request sent",
  match_fee_claimed: "Entry fee marked paid",
  invitation_received: "Match invitation",
  invitation_accepted: "Invitation accepted",
  invitation_declined: "Invitation declined",
  connection_request_received: "New connection request",
  connection_request_accepted: "Connection accepted",
  waitlist_slot_opened: "Waitlist update",
  team_full: "Team complete",
  match_reminder: "Match reminder",
  match_cancelled: "Match cancelled",
  removed_from_match: "Removed from match",
  subscription_activated: "Crease Pro activated",
  subscription_expiring: "Crease Pro expiring soon",
  generic: "Notification",
};

export function labelFor<T extends { value: string; label: string }>(
  options: readonly T[],
  value: string | null | undefined
) {
  return options.find((o) => o.value === value)?.label ?? value ?? "—";
}
