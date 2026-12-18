// The quick tour shown once, the first time someone opens their dashboard.
// target: the menu link it points at (SideNav marks each link with data-tour = its href).
export type TourStep = { title: string; text: string; target?: string };

const welcome = (who: string): TourStep => ({
  title: `Welcome to your ${who} dashboard`,
  text: "Here's a one-minute look at what each part does. You can skip it at any time.",
});

export const tours: Record<"parent" | "teacher" | "admin", TourStep[]> = {
  parent: [
    welcome("parent"),
    { target: "/parent", title: "Home", text: "Your tutor, this month's fees and recent classes in one place. When the tutor reaches your home, a 6-digit code appears at the top. Tell it to the tutor so the class counts." },
    { target: "/parent/request", title: "Request a tutor", text: "Ask for a tutor for any child. We call you and arrange a free demo class." },
    { target: "/parent/tuitions", title: "Tuitions", text: "Your running tuitions. In the first week you can ask for a different tutor for free." },
    { target: "/parent/fees", title: "Fees", text: "What you pay each month: the fee per hour times the classes taken." },
    { target: "/parent/support", title: "Help", text: "Ask for a new tutor or tell us about a problem. We reply quickly." },
    { target: "/parent/profile", title: "Profile", text: "Your name and phone number, so the tutor and our team can reach you." },
  ],
  teacher: [
    welcome("tutor"),
    { target: "/teacher", title: "Home", text: "Your steps to get verified, and new tuition offers to accept or decline." },
    { target: "/teacher/profile", title: "My profile", text: "Your subjects, areas, free times and fee per hour, plus the UPI or bank details we pay you on." },
    { target: "/teacher/documents", title: "Documents", text: "Upload your ID, address proof, marksheet and photo. We check them before verifying you." },
    { target: "/teacher/tuitions", title: "My tuitions", text: "At the student's home, press I've Arrived, then type the code the parent tells you. That counts the class." },
    { target: "/teacher/earnings", title: "Earnings", text: "What you earn each month after the service charge, and what we have paid." },
    { target: "/teacher/messages", title: "Messages", text: "Write to the HomeTutorsWorld team and read our replies." },
  ],
  admin: [
    welcome("admin"),
    { target: "/admin", title: "Overview", text: "Today's numbers and what needs your attention." },
    { target: "/admin/requests", title: "Requests", text: "Every tutor request. Assign or unassign a tutor, or tick extra requests and delete them." },
    { target: "/admin/tutors", title: "Tutors", text: "Check documents, verify, message, unassign or remove a tutor." },
    { target: "/admin/parents", title: "Parents", text: "Each family with their requests, tuitions and help requests." },
    { target: "/admin/tuitions", title: "Tuitions", text: "Running tuitions: set the fee per hour, change the status or unassign the tutor." },
    { target: "/admin/attendance", title: "Attendance", text: "Classes verified with the parent's code. Mark a class present yourself when the parent can't share it." },
    { target: "/admin/billing", title: "Billing", text: "Monthly bills: mark what parents have paid and what tutors have been paid." },
    { target: "/admin/support", title: "Support", text: "Tutor replacement requests and complaints from parents." },
    { target: "/admin/reviews", title: "Reviews", text: "Reviews parents write in their dashboard. Approve one to show it on the website." },
    { target: "/admin/settings", title: "Settings", text: "The service charge rates used for every bill." },
    { target: "/admin/staff", title: "Staff", text: "Give or take away admin access." },
  ],
};
