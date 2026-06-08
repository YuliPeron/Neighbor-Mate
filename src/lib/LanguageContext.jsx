import React, { createContext, useContext, useState } from "react";

const translations = {
  he: {
    // App-wide
    appTagline: "הקהילה שומרת על הילדים שלנו בזמן שההורים משרתים",
    langSwitch: "English",

    // Nav
    navHome: "בית",
    navBrowse: "חיפוש",
    navRequest: "בקשה",
    navProfile: "פרופיל",
    navSettings: "הגדרות",

    // Dashboard greetings
    parentGreeting: (name) => `היי ${name}, איך הילדים היום? 💛`,
    parentSub: "הקהילה שלך כאן בשבילך.",
    volunteerGreeting: (name) => `היי ${name}, מוכן לעזור? 🌟`,
    volunteerSub: "משפחות באזורך צריכות אותך.",

    // Parent dashboard
    postRequest: "פרסם בקשה חדשה לפעילות",
    postRequestSub: "מצא מתנדב לילדים שלך",
    myActiveRequests: "הבקשות הפעילות שלי",
    myPastActivities: "פעילויות עבר",
    noActiveRequests: "אין בקשות פעילות",
    noActiveRequestsSub: "פרסם בקשה כדי למצוא מתנדב לילדים שלך",
    statActive: "פעיל",
    statConfirmed: "מאושר",
    statCompleted: "הושלם",

    // Volunteer dashboard
    browseRequests: "עיון בבקשות פתוחות",
    browseRequestsSub: "מצא פעילויות שאתה יכול להוביל",
    requestsNearYou: "בקשות קרובות אליך",
    noOpenRequests: "אין בקשות פתוחות כרגע",
    noOpenRequestsSub: "בדוק שוב בקרוב – משפחות מפרסמות בקשות חדשות כל יום",
    statApplied: "הגשתי",
    statAccepted: "התקבלתי",
    statRating: "דירוג",

    // View toggle
    feedView: "עדכון",
    mapView: "מפה",

    // Browse page
    browseTitle: "עיון בבקשות",
    searchPlaceholder: "חיפוש לפי שכונה, תיאור...",
    filterAll: "הכל",
    noMatchingRequests: "לא נמצאו בקשות תואמות",
    noMatchingSub: "נסה לשנות את המסננים או חזור מאוחר יותר",

    // Activity types
    sports: "ספורט",
    music: "מוזיקה",
    art: "אמנות",
    languages: "שפות",
    movement: "תנועה / יוגה",
    creative_play: "משחק יצירתי",
    other: "אחר",

    // Location types
    my_house: "בבית שלי",
    backyard: "חצר",
    near_shelter: "ליד מקלט",
    public_space: "מרחב ציבורי",

    // Urgency
    urgencyLow: "נמוכה",
    urgencyMedium: "בינונית",
    urgencyHigh: "דחוף",

    // Status
    statusPending: "ממתין",
    statusApplied: "מתנדבים הגישו",
    statusConfirmed: "מאושר",
    statusDone: "הושלם",
    statusCancelled: "בוטל",

    // New request page
    newRequestTitle: "בקשה חדשה לפעילות",
    activityType: "סוג הפעילות",
    kids: "ילדים",
    ageFrom: "גיל מ-",
    ageTo: "גיל עד",
    preferredDate: "תאריך מועדף",
    time: "שעה",
    timeMorning: "בוקר (8-12)",
    timeAfternoon: "צהריים (12-16)",
    timeEvening: "ערב (16-20)",
    timeFlexible: "גמיש",
    location: "מיקום",
    urgency: "דחיפות",
    urgencyLowFull: "נמוכה – מתי שניתן",
    urgencyMediumFull: "בינונית – השבוע",
    urgencyHighFull: "דחוף – בהקדם האפשרי",
    additionalDetails: "פרטים נוספים",
    additionalDetailsPlaceholder: "פרטים שהמתנדב צריך לדעת...",
    customActivityPlaceholder: "איזה סוג פעילות?",
    postRequestBtn: "פרסם בקשה",
    posting: "מפרסם...",

    // Profile setup
    welcomeTitle: "ברוכים הבאים ל-NeighborMate",
    welcomeSub: "איך תרצו להשתמש באפליקציה?",
    imParent: "אני הורה",
    imParentSub: "בן/בת הזוג שלי משרת/ת במילואים ואני צריך/ה עזרה עם פעילויות לילדים",
    imVolunteer: "אני מתנדב/ת",
    imVolunteerSub: "אני רוצה לעזור למשפחות על ידי הובלת פעילויות כיפיות לילדים",
    continue: "המשך",
    tellUsAboutYourself: "ספרו לנו עליכם",
    soNeighborsKnow: "כדי שהשכנים שלכם ידעו מי אתם",
    yourName: "שמך",
    neighborhood: "שכונה",
    city: "עיר",
    phone: "טלפון",
    shortBio: "ביוגרפיה קצרה",
    bioParentPlaceholder: "ספר לנו קצת על המשפחה שלך...",
    bioVolunteerPlaceholder: "ספר למשפחות למה אתה מתאים לילדים שלהם...",
    numberOfKids: "מספר ילדים",
    kidsAges: "גילאי הילדים",
    kidsAgesPlaceholder: "לדוגמה: 3, 6, 9",
    back: "חזרה",
    next: "הבא",
    getStarted: "בוא נתחיל",
    settingUp: "מגדיר...",
    whatCanYouOffer: "מה תוכל להציע?",
    selectSkills: "בחר את הכישורים והתחומי עניין שלך",
    otherSkill: "אחר / אחרת",
    otherSkillPlaceholder: "למשל: שחמט, צילום, תיאטרון, בישול עם ילדים...",
    addCustomSkill: "הוסף",

    // Profile page
    myProfile: "הפרופיל שלי",
    edit: "עריכה",
    cancel: "ביטול",
    save: "שמור",
    skills: "כישורים",
    noSkillsAdded: "לא נוספו כישורים",
    noBioYet: "אין ביוגרפיה עדיין",
    reviews: "ביקורות",
    parent: "הורה",
    volunteer: "מתנדב/ת",

    // Settings page
    settingsTitle: "הגדרות",
    yourRole: "התפקיד שלך",
    currentlyParent: (role) => `אתה משתמש ב-NeighborMate כ${role === "parent" ? "הורה" : "מתנדב/ת"}.`,
    switchToVolunteer: "עבור למצב מתנדב/ת",
    switchToParent: "עבור למצב הורה",
    account: "חשבון",
    email: "אימייל",
    name: "שם",
    logout: "התנתק",
    about: "אודות",

    // Request detail
    activityRequest: "בקשה לפעילות",
    applyToLead: "הגש מועמדות להוביל פעילות זו",
    yourMessage: "הודעה שלך להורה",
    messagePlaceholder: "היי! אשמח לעזור עם הפעילות הזו. יש לי ניסיון ב...",
    submitApplication: "שלח מועמדות",
    applying: "שולח...",
    youApplied: "הגשת מועמדות לפעילות זו",
    appStatus: "סטטוס",
    volunteerApplications: "מועמדויות מתנדבים",
    accept: "אשר",
    markDone: "סמן כהושלמה",
    rateVolunteer: "דרג את המתנדב",
    howWasActivity: "איך הייתה הפעילות?",
    submitReview: "שלח ביקורת",
    kidsCount: (n) => `${n} ילד${n !== 1 ? "ים" : ""}`,
    distanceAway: (d) => `${d} ממך`,

    // My Applications
    myApplicationsTitle: "הבקשות שהגשתי",
    applicationsCount: "בקשות",
    noApplicationsYet: "טרם הגשת מועמדויות",
    noApplicationsYetSub: "עיין בבקשות פתוחות והגש מועמדות לפעילות שמתאימה לך",
    noCommentLeft: "ללא תגובה",
    seeAllReviews: (n) => `ראה את כל ${n} הביקורות`,

    // Map
    searchByAddress: "חיפוש לפי כתובת או שם רחוב...",
    resultsOnMap: (n) => `${n} בקש${n !== 1 ? "ות" : "ה"} במפה`,
    distance: "מרחק",
    anyDistance: "כל מרחק",
    clearFilters: "נקה מסננים",
    urgent: "דחוף",
    medium: "בינוני",
    low: "נמוך",
    viewDetails: "צפה בפרטים →",
  },

  en: {
    appTagline: "Community keeping our kids rooted while parents serve",
    langSwitch: "עברית",

    navHome: "Home",
    navBrowse: "Browse",
    navRequest: "Request",
    navProfile: "Profile",
    navSettings: "Settings",

    parentGreeting: (name) => `Hi ${name}, how are the kids today? 💛`,
    parentSub: "Your community is here for you.",
    volunteerGreeting: (name) => `Hi ${name}, ready to help? 🌟`,
    volunteerSub: "Families in your area need you.",

    postRequest: "Post a New Activity Request",
    postRequestSub: "Find a volunteer for your kids",
    myActiveRequests: "My Active Requests",
    myPastActivities: "Past Activities",
    noActiveRequests: "No active requests",
    noActiveRequestsSub: "Post a request to find a volunteer for your kids",
    statActive: "Active",
    statConfirmed: "Confirmed",
    statCompleted: "Completed",

    browseRequests: "Browse Open Requests",
    browseRequestsSub: "Find activities you can lead",
    requestsNearYou: "Requests Near You",
    noOpenRequests: "No open requests right now",
    noOpenRequestsSub: "Check back soon – families post new requests every day",
    statApplied: "Applied",
    statAccepted: "Accepted",
    statRating: "Rating",

    feedView: "Feed",
    mapView: "Map",

    browseTitle: "Browse Requests",
    searchPlaceholder: "Search by neighborhood, description...",
    filterAll: "All",
    noMatchingRequests: "No matching requests",
    noMatchingSub: "Try adjusting your filters or check back later",

    sports: "Sports",
    music: "Music",
    art: "Art",
    languages: "Languages",
    movement: "Movement / Yoga",
    creative_play: "Creative Play",
    other: "Other",

    my_house: "At My House",
    backyard: "Backyard",
    near_shelter: "Near Shelter",
    public_space: "Public Space",

    urgencyLow: "Low",
    urgencyMedium: "Medium",
    urgencyHigh: "Urgent",

    statusPending: "Pending",
    statusApplied: "Volunteers Applied",
    statusConfirmed: "Confirmed",
    statusDone: "Done",
    statusCancelled: "Cancelled",

    newRequestTitle: "New Activity Request",
    activityType: "Activity Type",
    kids: "Kids",
    ageFrom: "Age From",
    ageTo: "Age To",
    preferredDate: "Preferred Date",
    time: "Time",
    timeMorning: "Morning (8-12)",
    timeAfternoon: "Afternoon (12-16)",
    timeEvening: "Evening (16-20)",
    timeFlexible: "Flexible",
    location: "Location",
    urgency: "Urgency",
    urgencyLowFull: "Low – whenever possible",
    urgencyMediumFull: "Medium – this week",
    urgencyHighFull: "Urgent – ASAP",
    additionalDetails: "Additional Details",
    additionalDetailsPlaceholder: "Any details the volunteer should know...",
    customActivityPlaceholder: "What kind of activity?",
    postRequestBtn: "Post Request",
    posting: "Posting...",

    welcomeTitle: "Welcome to NeighborMate",
    welcomeSub: "How would you like to use the app?",
    imParent: "I'm a Parent",
    imParentSub: "My partner is serving in Miluim and I need help with activities for my kids",
    imVolunteer: "I'm a Volunteer",
    imVolunteerSub: "I want to help families by leading fun activities for kids",
    continue: "Continue",
    tellUsAboutYourself: "Tell us about yourself",
    soNeighborsKnow: "So your neighbors know who you are",
    yourName: "Your Name",
    neighborhood: "Neighborhood",
    city: "City",
    phone: "Phone",
    shortBio: "Short Bio",
    bioParentPlaceholder: "Tell us a bit about your family...",
    bioVolunteerPlaceholder: "Tell families why you'd be great with their kids...",
    numberOfKids: "Number of Kids",
    kidsAges: "Kids Ages",
    kidsAgesPlaceholder: "e.g. 3, 6, 9",
    back: "Back",
    next: "Next",
    getStarted: "Get Started",
    settingUp: "Setting up...",
    whatCanYouOffer: "What can you offer?",
    selectSkills: "Select your skills and interests",
    otherSkill: "Other / Custom",
    otherSkillPlaceholder: "e.g. Chess, Photography, Theatre, Cooking with kids...",
    addCustomSkill: "Add",

    myProfile: "My Profile",
    edit: "Edit",
    cancel: "Cancel",
    save: "Save",
    skills: "Skills",
    noSkillsAdded: "No skills added",
    noBioYet: "No bio yet",
    reviews: "Reviews",
    parent: "Parent",
    volunteer: "Volunteer",

    settingsTitle: "Settings",
    yourRole: "Your Role",
    currentlyParent: (role) => `You're currently using NeighborMate as a ${role}.`,
    switchToVolunteer: "Switch to Volunteer Mode",
    switchToParent: "Switch to Parent Mode",
    account: "Account",
    email: "Email",
    name: "Name",
    logout: "Log Out",
    about: "About",

    activityRequest: "Activity Request",
    applyToLead: "Apply to Lead This Activity",
    yourMessage: "Your Message to the Parent",
    messagePlaceholder: "Hi! I'd love to help with this activity. I have experience with...",
    submitApplication: "Submit Application",
    applying: "Applying...",
    youApplied: "You applied for this activity",
    appStatus: "Status",
    volunteerApplications: "Volunteer Applications",
    accept: "Accept",
    markDone: "Mark Activity as Completed",
    rateVolunteer: "Rate the Volunteer",
    howWasActivity: "How was the activity?",
    submitReview: "Submit Review",
    kidsCount: (n) => `${n} kid${n !== 1 ? "s" : ""}`,
    distanceAway: (d) => `${d} away`,

    searchByAddress: "Search by address or street name...",
    resultsOnMap: (n) => `${n} request${n !== 1 ? "s" : ""} on map`,
    distance: "Distance",
    anyDistance: "Any distance",
    clearFilters: "Clear all filters",
    urgent: "Urgent",
    medium: "Medium",
    low: "Low",
    viewDetails: "View Details →",

    // My Applications
    myApplicationsTitle: "My Applications",
    applicationsCount: "applications",
    noApplicationsYet: "No applications yet",
    noApplicationsYetSub: "Browse open requests and apply to activities that suit you",
    noCommentLeft: "No comment left",
    seeAllReviews: (n) => `See all ${n} reviews`,
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("he");
  const t = translations[lang];
  const isRTL = lang === "he";
  const toggleLang = () => setLang((l) => (l === "he" ? "en" : "he"));

  return (
    <LanguageContext.Provider value={{ lang, t, isRTL, toggleLang }}>
      <div dir={isRTL ? "rtl" : "ltr"} className={isRTL ? "font-body" : "font-body"}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}