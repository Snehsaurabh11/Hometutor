import type { Metadata } from "next";
import { SiteFrame } from "@/components/SiteFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and Conditions for Tutors | HomeTutorsWorld",
  alternates: { canonical: "/terms/tutors" },
};

// From the HomeTutorsWorld "Terms and Conditions For Tutors" document.
const terms = [
  "For long-term classes, our service charge is 40% of the tuition fee in the first month and 8% of the tuition fee from the second month onwards (for each home tuition).",
  "For short-term classes and crash courses, we charge 25% of the total payment.",
  "The registration charge is ₹300 only, valid for 1 year from the date you are assigned your first tuition.",
  "For online/live tuitions, our service charge is 50% of the tuition fee in the first month and 15% from the second month onwards (for each online/live tuition).",
  "We try to provide a tuition opportunity as soon as possible, matching your criteria. The maximum time we take is 1 month from the date your registration is confirmed. If we fail to provide any opportunity for any reason, you may get your registration fee back.",
  "The registration fee is not refundable once you get any tuition opportunity, because we only provide the opportunity. Confirming the tuition is your duty.",
  "HomeTutorsWorld collects the advance fee from parents after 3 classes in the first month, and from the second month onwards on the 1st or 2nd day of each month.",
  "You can collect your fee from us within a week after completing the month, course or session.",
  "We transfer your fee to your bank account or by Google Pay, Paytm or PhonePe.",
  "As your active partner, we handle all marketing and billing for students so you can focus on teaching.",
  "Submit a photocopy of your ID proof to each new client.",
  "If a parent asks to check your ID proof, address proof or educational qualifications, please help them verify your details.",
  "The relationship between HomeTutorsWorld and you is not that of employer and employee. You accept full responsibility for income tax and other liabilities on any fee from a tuition contract.",
  "Provide a valid mobile number and personal email at registration. Fake profiles lead to cancellation of registration without notice.",
  "If your phone number, email, location, teaching type or other details change, update your profile.",
  "To deactivate your profile, call us. To stay associated with us, follow our terms and guidelines.",
  "The final decision to take a particular student is yours alone.",
  "We advise you to teach only when at least one parent is present in the house.",
  "We are not responsible for any inconvenience or mishap. If you feel uncomfortable, you may leave that tuition and inform us.",
  "If a client hires you after a gap following the trial class (days, weeks or months), you must inform us and update the tuition information; otherwise we are not responsible for any inconvenience.",
  "All information provided is believed reliable but is not guaranteed and should be independently verified.",
  "If you agree to take an assignment, you must complete it. In unavoidable circumstances, give at least 5 days' notice.",
  "Inform HomeTutorsWorld 5 days before leaving a tuition. Otherwise 40% of the fee is deducted as a fine.",
  "Arrange the demo class within 24 hours of receiving the tuition details. If that is not possible for any reason, inform us immediately.",
  "In case of any fraud by you with any client or with us, we are free to take legal action against you.",
];

const notes = [
  "Classes of up to 1 month are short-term; classes of more than 1 month are long-term, based on what the parent or student asks for. This applies to home tuitions only.",
  "The service charges above are for home tuitions and online/live one-to-one tuitions.",
  "If classes stop within a month, from your side or the family's side because of teaching-related issues, they are not treated as short-term.",
  "HomeTutorsWorld may change any information and update these terms from time to time without prior notice.",
];

const cancellation = [
  "Misconduct towards a client or us.",
  "Absence for a long time without informing us.",
  "Not following the rules above.",
  "Not being regular or punctual for classes.",
  "Failing 2 assignments in a row for any reason (a 3rd chance may be considered in specific circumstances).",
];

export default function TutorTermsPage() {
  return (
    <SiteFrame>
      <div className="bg-accent text-night"><h1 className="mx-auto max-w-[824px] px-5 pb-7 pt-4 text-[34px] sm:px-6 font-extrabold leading-none md:pb-14 md:pt-12 md:text-[60px]">Terms and Conditions for Tutors</h1></div>
      <div className="mx-auto flex max-w-[824px] flex-col gap-5 px-5 py-8 text-base leading-relaxed sm:px-6 md:gap-6 md:py-12 md:text-lg">
      <p className="text-muted">
        HomeTutorsWorld connects tutors with students for all subjects and classes, languages, IIT, PMT/NEET, hobby classes and competitive exams
        in Delhi, Noida, Greater Noida, Gurgaon, Faridabad and Ghaziabad. Our services: home tuitions, online/live tuitions (one to one or group)
        and homework help. Please read these terms carefully before registering.
      </p>
      <ol className="list-decimal space-y-3 pl-6">{terms.map((t) => <li key={t}>{t}</li>)}</ol>
      <h2 className="text-xl font-bold">Notes</h2>
      <ol className="list-decimal space-y-2 pl-6">{notes.map((t) => <li key={t}>{t}</li>)}</ol>
      <h2 className="text-xl font-bold">Registration can be cancelled without notice for</h2>
      <ol className="list-decimal space-y-2 pl-6">{cancellation.map((t) => <li key={t}>{t}</li>)}</ol>
      <p>
        To register, we need address proof (current and permanent), ID proof, a photograph, marksheets or certificates from class 10 to your highest
        degree, and one reference contact from friends or family.
      </p>
      <p className="text-muted">Questions? Call or WhatsApp <a href={`tel:${site.phone}`} className="font-semibold text-primary">{site.phoneDisplay}</a>.</p>
      </div>
    </SiteFrame>
  );
}
