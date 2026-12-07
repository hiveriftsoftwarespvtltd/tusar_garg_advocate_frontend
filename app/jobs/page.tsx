import type { Metadata } from "next";
import JobsHero from "./components/JobsHero";
import JobsCategoryGrid from "./components/JobsCategoryGrid";
import FeaturedOpenings from "./components/FeaturedOpenings";
import LatestNotifications from "./components/LatestNotifications";
import JobHighlights from "./components/JobHighlights";
import InfoBanner from "./components/InfoBanner";
import DynamicFaqSection from "../components/DynamicFaqSection";

export const metadata: Metadata = {
  title: "Legal Jobs, Judicial Clerkships & Law Internships | Advocate Tushar Garg",
  description: "Explore legal career opportunities including Judicial Clerkships, Supreme Court Internships, Public Prosecutor roles, Law Officer vacancies, and Corporate Counsel positions in India.",
  keywords: [

    "Advocate on Record Tushar Garg",
    "Legal Jobs India",
    "Judicial Clerkship Supreme Court",
    "Law Internships Delhi",
    "Supreme Court Internship",
    "Law Officer Vacancy",
    "Corporate Counsel Jobs",
    "Legal Careers India",
    "Advocate Tushar Garg"
  ],
  alternates: {
    canonical: "/jobs",
  },
};

export default function JobsPage() {
  return (
    <main className="min-h-screen bg-[#fafafa]">
      {/* 1. Hero Section */}
      <JobsHero />

      {/* 2. Browse By Category */}
      <JobsCategoryGrid />

      {/* 3. Featured Openings & Latest Notifications */}
      <div className="max-w-[1280px] mx-auto px-4 py-12">
        <div className="w-full">
          <FeaturedOpenings />
        </div>
        {/* <div className="lg:w-[40%] xl:w-[35%]">
          <LatestNotifications />
        </div> */}
      </div>

      {/* 4. Job Detail Highlights */}
      <JobHighlights />

      {/* 5. Bottom Info Banner */}
      <InfoBanner />

      {/* 6. Dynamic Legal Jobs & Internships FAQs */}
      <DynamicFaqSection placement="JOBS" variant="jobs" />
    </main>
  );
}
