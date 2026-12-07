"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, HelpCircle, Scale } from "lucide-react";
import { FaqItem, getPublicFaqs } from "../../lib/api/faqs";

interface DynamicFaqSectionProps {
  placement:
    | "HOME"
    | "ABOUT"
    | "LAWS"
    | "LAW_CATEGORY"
    | "COURTS"
    | "COURT_PROFILE"
    | "JUDGMENTS"
    | "BARE_ACTS"
    | "LEGAL_DRAFTS"
    | "JUDICIARY"
    | "COLLEGES"
    | "JOBS"
    | "RESOURCES";
  variant?:
    | "home"
    | "about"
    | "laws"
    | "law-category"
    | "courts"
    | "court-profile"
    | "judgments"
    | "bare-acts"
    | "legal-drafts"
    | "judiciary"
    | "colleges"
    | "jobs"
    | "resources";
  targetSlug?: string;
  topicTitle?: string;
}

export default function DynamicFaqSection({
  placement,
  variant = "home",
  targetSlug,
  topicTitle,
}: DynamicFaqSectionProps) {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  useEffect(() => {
    let isMounted = true;
    async function loadFaqs() {
      try {
        const data = await getPublicFaqs(placement, targetSlug);
        if (isMounted) {
          setFaqs(data);
          setOpenIndex(data.length > 0 ? 0 : null);
        }
      } catch (err) {
        console.error("Failed to fetch dynamic FAQs:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadFaqs();
    return () => {
      isMounted = false;
    };
  }, [placement, targetSlug]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(faqs.map((f) => (f.category || "").trim()).filter(Boolean))
    );
    return unique.length > 1 ? ["All", ...unique] : [];
  }, [faqs]);

  const visibleFaqs = useMemo(() => {
    if (selectedCategory === "All") return faqs;
    return faqs.filter((f) => (f.category || "").trim() === selectedCategory);
  }, [faqs, selectedCategory]);

  if (!loading && faqs.length === 0) {
    return null;
  }

  const sectionBg =
    variant === "about"
      ? "bg-[#F8F7F3] border-t border-[#E7E4DC]"
      : "bg-[#F8F7F3] border-t border-[#E7E4DC]";

  const containerWidth =
    variant === "about"
      ? "max-w-[1200px]"
      : variant === "laws" ||
        variant === "court-profile" ||
        variant === "judgments" ||
        variant === "legal-drafts" ||
        variant === "judiciary" ||
        variant === "colleges" ||
        variant === "jobs" ||
        variant === "resources"
      ? "max-w-[1280px]"
      : variant === "law-category"
      ? "max-w-[1350px]"
      : "max-w-[1440px] 2xl:max-w-[1560px]";

  const isLaws = variant === "laws";
  const isLawCategory = variant === "law-category";
  const isCourts = variant === "courts";
  const isCourtProfile = variant === "court-profile";
  const isJudgments = variant === "judgments";
  const isBareActs = variant === "bare-acts";
  const isLegalDrafts = variant === "legal-drafts";
  const isJudiciary = variant === "judiciary";
  const isColleges = variant === "colleges";
  const isJobs = variant === "jobs";
  const isResources = variant === "resources";

  return (
    <section id="faqs" className={`${sectionBg} py-16 sm:py-20`}>
      <div className={`${containerWidth} mx-auto px-4 sm:px-6 lg:px-8`}>
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[#101D35]/5 border border-[#B69A63]/35 px-3.5 py-1 rounded-full mb-3">
              <HelpCircle size={13} className="text-[#B69A63]" />
              <span className="text-[#101D35] text-[11px] font-bold tracking-widest uppercase">
                FREQUENTLY ASKED QUESTIONS
              </span>
            </div>
            <h2 className="font-serif text-[26px] sm:text-[34px] font-bold text-[#101D35] uppercase tracking-tight leading-tight">
              {isLawCategory ? (
                <>
                  {topicTitle || "Practice Area"} <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isCourtProfile ? (
                <>
                  {topicTitle || "District Court"} <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isJudgments ? (
                <>
                  Judgments &amp; Case Law <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isBareActs ? (
                <>
                  Bare Acts &amp; Gazette <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isLegalDrafts ? (
                <>
                  Legal Drafts &amp; Notices <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isJudiciary ? (
                <>
                  Judiciary Examinations <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isColleges ? (
                <>
                  Law Colleges &amp; Admissions <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isJobs ? (
                <>
                  Legal Jobs &amp; Internships <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isResources ? (
                <>
                  Legal Resources &amp; Guides <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isCourts ? (
                <>
                  Courts &amp; Judicial Forums <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : isLaws ? (
                <>
                  Indian Laws &amp; Bare Acts <span className="text-[#B69A63]">FAQs</span>
                </>
              ) : (
                <>
                  Chambers &amp; Legal Practice <span className="text-[#B69A63]">FAQs</span>
                </>
              )}
            </h2>
            <div className="w-14 h-0.5 bg-[#B69A63] mt-3" />
            <p className="text-[#4A5568] text-[13.5px] sm:text-[15px] mt-3 leading-relaxed">
              {isLawCategory
                ? `Frequently asked legal, statutory, and procedural questions regarding ${topicTitle || "this area of legal practice"}.`
                : isCourtProfile
                ? "Common questions regarding District Court case status, certified copies, registry procedures, and High Court / Supreme Court appellate remedies."
                : isJudgments
                ? "Key answers regarding Supreme Court neutral citations (INSC), binding precedent (Article 141), High Court rulings, and case-law research."
                : isBareActs
                ? "Essential guidance on downloading official Indian Bare Act PDFs, Central enactments, new criminal codes (BNS, BNSS, BSA), and statutory amendments."
                : isLegalDrafts
                ? "Essential guidance on legal notice formats, petitions, affidavits, stamp duty considerations, and court-ready drafting standards."
                : isJudiciary
                ? "Essential guidance on State Judicial Services (PCS-J, DJS, RJS, HJS), exam stages, updated syllabi, and previous year papers."
                : isColleges
                ? "Essential guidance on National Law Universities (NLUs), CLAT/AILET/CUET admissions, 3-Year & 5-Year LL.B. courses, and BCI practice requirements."
                : isJobs
                ? "Essential guidance on legal internships, judicial clerkships, law officer vacancies, application timelines, and official eligibility criteria."
                : isResources
                ? "Essential guidance on legal terminology, Latin maxims, court procedures, filing guides, and public legal research materials."
                : isCourts
                ? "Essential procedural guidance on the Supreme Court of India, Constitutional High Courts, District Judiciary, and specialized Statutory Tribunals."
                : isLaws
                ? "Key answers regarding Central & State Bare Acts, recent criminal law reforms (BNS, BNSS, BSA), statutory amendments, and legal research."
                : "Essential procedural information regarding Advocate-on-Record filings, Supreme Court remedies, High Court representation, and chambers inquiries."}
            </p>
          </div>

          <Link
            href="/faqs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#B69A63] text-[#101D35] hover:bg-[#B69A63] hover:text-[#101D35] font-semibold text-xs uppercase tracking-wider transition-colors self-start md:self-auto shrink-0"
          >
            <span>Explore Full Legal FAQs</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Category Filter Pills (shown when multiple categories exist) */}
        {!loading && categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setOpenIndex(0);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#101D35] text-[#B69A63] shadow-xs"
                    : "bg-white text-[#4A5568] border border-[#E7E4DC] hover:border-[#B69A63] hover:text-[#101D35]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div className="space-y-3.5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white border border-[#E7E4DC] rounded-2xl p-5 animate-pulse flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 flex-1">
                  <div className="w-7 h-7 rounded-lg bg-gray-200 shrink-0" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
                <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          /* Accordion List */
          <div className="space-y-3.5">
            {visibleFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq._id || idx}
                  className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? "border-[#B69A63] shadow-md ring-1 ring-[#B69A63]/20"
                      : "border-[#E7E4DC] hover:border-[#B69A63]/50 shadow-2xs"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between p-5 text-left bg-white hover:bg-[#F8F7F3]/60 transition-colors gap-4 cursor-pointer"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors mt-0.5 sm:mt-0 ${
                          isOpen
                            ? "bg-[#101D35] text-[#B69A63]"
                            : "bg-[#F8F7F3] text-[#737B88] border border-[#E7E4DC]"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <span
                          className={`font-serif font-bold text-sm sm:text-[16px] leading-snug block transition-colors ${
                            isOpen ? "text-[#101D35]" : "text-[#202632]"
                          }`}
                        >
                          {faq.question}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {faq.category && (
                        <span className="hidden md:inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#101D35]/5 text-[#101D35] border border-[#E7E4DC]">
                          {faq.category}
                        </span>
                      )}
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isOpen
                            ? "bg-[#B69A63]/20 text-[#987E4C] rotate-180"
                            : "bg-[#F8F7F3] text-[#737B88]"
                        }`}
                      >
                        <ChevronDown size={16} />
                      </div>
                    </div>
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="px-5 pb-5 pt-0 border-t border-[#E7E4DC]/70 bg-[#F8F7F3]/50">
                      <p className="text-[13.5px] sm:text-[14px] text-[#4A5568] leading-relaxed pt-4 whitespace-pre-line">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Note & CTA */}
        <div className="mt-8 bg-[#101D35] text-white rounded-2xl p-5 sm:p-6 border border-[#B69A63]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#B69A63]/15 border border-[#B69A63]/40 text-[#B69A63] flex items-center justify-center shrink-0">
              <Scale size={18} />
            </div>
            <div>
              <p className="font-serif text-sm sm:text-base font-bold text-white">
                Have a specific procedural or appellate question?
              </p>
              <p className="text-xs text-white/70 mt-0.5">
                Reach out to the Chambers of Advocate Tushar Garg (AOR) for structured legal awareness and consultation.
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#B69A63] hover:bg-[#CBB484] text-[#101D35] font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
          >
            <span>Contact Chambers</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
