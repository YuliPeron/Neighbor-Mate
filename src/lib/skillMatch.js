/**
 * Maps activity_type keys to the Hebrew skill strings used in UserProfile.skills
 * so we can detect when a volunteer's skills match an open request.
 */
export const ACTIVITY_TYPE_TO_SKILLS = {
  sports:        ["ספורט"],
  music:         ["מוזיקה"],
  art:           ["אמנות", "אומנות", "אומנות יד", "צילום"],
  languages:     ["שפות"],
  movement:      ["תנועה / יוגה", "ריקוד"],
  creative_play: ["משחק יצירתי", "משחקי לוח", "קריאה וסיפורים", "בישול", "מדע"],
  other:         [],
};

/**
 * Returns true if the volunteer's skills match the given activity_type.
 * @param {string[]} volunteerSkills - e.g. ["ספורט","מוזיקה"]
 * @param {string}   activityType    - e.g. "sports"
 */
export function isSkillMatch(volunteerSkills = [], activityType) {
  if (!activityType || !volunteerSkills?.length) return false;
  const relevantSkills = ACTIVITY_TYPE_TO_SKILLS[activityType] || [];
  return relevantSkills.some((skill) => volunteerSkills.includes(skill));
}

/**
 * Sorts requests so matching ones appear first.
 * @param {object[]} requests
 * @param {string[]} volunteerSkills
 */
export function sortRequestsBySkillMatch(requests = [], volunteerSkills = []) {
  if (!volunteerSkills?.length) return requests;
  return [...requests].sort((a, b) => {
    const aMatch = isSkillMatch(volunteerSkills, a.activity_type) ? 1 : 0;
    const bMatch = isSkillMatch(volunteerSkills, b.activity_type) ? 1 : 0;
    return bMatch - aMatch; // matching ones first
  });
}