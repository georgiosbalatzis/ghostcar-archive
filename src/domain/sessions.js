export const SUPPORTED_SESSION_NAMES = [
  "Qualifying",
  "Race",
  "Sprint",
  "Sprint Qualifying",
  "Sprint Shootout",
  "Practice 1",
  "Practice 2",
  "Practice 3",
];

const SESSION_LABELS = {
  Qualifying: "Κατατακτήριες",
  Race: "Αγώνας",
  Sprint: "Sprint",
  "Sprint Qualifying": "Κατατακτήριες Sprint",
  "Sprint Shootout": "Sprint Shootout",
  "Practice 1": "Δοκιμές 1",
  "Practice 2": "Δοκιμές 2",
  "Practice 3": "Δοκιμές 3",
};

export function formatSessionLabel(sessionName) {
  return SESSION_LABELS[sessionName] || sessionName;
}
