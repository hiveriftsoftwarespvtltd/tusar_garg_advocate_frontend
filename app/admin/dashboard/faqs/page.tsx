"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Edit2,
  HelpCircle,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  createFaq,
  deleteFaq,
  FaqItem,
  FaqPayload,
  FaqPlacement,
  getAllFaqsAdmin,
  getPracticeAreaLabel,
  normalizePracticeFaqSlug,
  normalizeStateFaqSlug,
  PRACTICE_AREA_FAQ_OPTIONS,
  toggleFaqStatus,
  updateFaq,
} from "../../../../lib/api/faqs";
import { getPublishedStates, StateData } from "../../../../lib/api/states";

const SUGGESTED_CATEGORIES = [
  "Supreme Court & AOR",
  "Practice Areas",
  "Courts & Jurisdiction",
  "Consultation & Process",
  "General & Chambers",
  "Bare Acts & Statutes",
  "Criminal Laws (BNS / BNSS / BSA)",
  "Courts & Judicial Forums",
  "District Courts & Court Profiles",
  "Tribunals & e-Courts",
  "Judgments & Precedents",
  "Citations & e-SCR",
  "Bare Acts & PDFs",
  "Legal Drafts & Notices",
  "Judiciary Exams (PCS-J / DJS)",
  "Law Colleges & NLUs",
  "Legal Jobs & Internships",
  "Legal Resources & Maxims",
  "Constitutional Law",
  "Criminal Law",
  "Civil Litigation",
  "Corporate Law",
  "Tax Law",
  "Property Law",
  "Family Law",
  "Labour & Service Law",
  "Arbitration Law",
  "Insolvency & Bankruptcy",
  "Consumer Law",
  "Environmental Law",
];

const PLACEMENT_LABELS: Record<FaqPlacement, string> = {
  BOTH: "Home & About Us",
  HOME: "Home Page Only",
  ABOUT: "About Us Only",
  LAWS: "Laws Page Only",
  LAW_CATEGORY: "Practice Area Route",
  COURTS: "Courts Page Only",
  COURT_PROFILE: "Court Profiles & State Courts",
  JUDGMENTS: "Judgments Page Only",
  BARE_ACTS: "Bare Acts Page Only",
  LEGAL_DRAFTS: "Legal Drafts Page Only",
  JUDICIARY: "Judiciary Page Only",
  COLLEGES: "Law Colleges Page Only",
  JOBS: "Jobs & Internships Page Only",
  RESOURCES: "Resources Page Only",
  ALL_PAGES: "All Pages",
};

const PLACEMENT_BADGE_CLASSES: Record<FaqPlacement, string> = {
  BOTH: "bg-[#c9a84c]/15 text-[#9a7620]",
  HOME: "bg-blue-50 text-blue-700",
  ABOUT: "bg-purple-50 text-purple-700",
  LAWS: "bg-amber-50 text-amber-800 border border-amber-200",
  LAW_CATEGORY: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  COURTS: "bg-teal-50 text-teal-700 border border-teal-200",
  COURT_PROFILE: "bg-cyan-50 text-cyan-800 border border-cyan-200",
  JUDGMENTS: "bg-rose-50 text-rose-700 border border-rose-200",
  BARE_ACTS: "bg-orange-50 text-orange-800 border border-orange-200",
  LEGAL_DRAFTS: "bg-sky-50 text-sky-800 border border-sky-200",
  JUDICIARY: "bg-lime-50 text-lime-800 border border-lime-200",
  COLLEGES: "bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200",
  JOBS: "bg-pink-50 text-pink-700 border border-pink-200",
  RESOURCES: "bg-slate-100 text-slate-800 border border-slate-300",
  ALL_PAGES: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

export default function AdminFaqsPage() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [statesList, setStatesList] = useState<StateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Filters, sorting & pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [placementFilter, setPlacementFilter] = useState<"ALL" | FaqPlacement>("ALL");
  const [practiceSlugFilter, setPracticeSlugFilter] = useState<string>("ALL");
  const [stateSlugFilter, setStateSlugFilter] = useState<string>("ALL_FILTER");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<"displayOrder" | "question" | "category">("displayOrder");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [formData, setFormData] = useState<FaqPayload>({
    question: "",
    answer: "",
    category: "General & Chambers",
    placement: "BOTH",
    targetSlug: "ALL",
    displayOrder: 1,
    isActive: true,
  });

  const loadData = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const [data, states] = await Promise.all([
        getAllFaqsAdmin(),
        getPublishedStates().catch(() => []),
      ]);
      setItems(data);
      if (Array.isArray(states) && states.length > 0) {
        setStatesList(states);
      }
    } catch (err) {
      console.error("Failed to load FAQs", err);
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const getStateLabel = (slug?: string) => {
    const norm = normalizeStateFaqSlug(slug);
    if (!norm || norm === "ALL") return "All States & Profiles";
    const found = statesList.find((s) => s.slug?.toLowerCase() === norm);
    if (found) return found.name;
    return norm
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  const resetForm = () => {
    setEditId(null);
    setShowForm(false);
    setFormData({
      question: "",
      answer: "",
      category: "General & Chambers",
      placement: "BOTH",
      targetSlug: "ALL",
      displayOrder: items.length + 1,
      isActive: true,
    });
  };

  const openCreateModal = () => {
    setEditId(null);
    const defaultPlacement = placementFilter !== "ALL" ? placementFilter : "BOTH";
    let defaultSlug = "ALL";
    if (defaultPlacement === "LAW_CATEGORY" && practiceSlugFilter !== "ALL") {
      defaultSlug = practiceSlugFilter;
    } else if (
      defaultPlacement === "COURT_PROFILE" &&
      stateSlugFilter !== "ALL_FILTER" &&
      stateSlugFilter !== "ALL"
    ) {
      defaultSlug = stateSlugFilter;
    }

    const defaultCategory =
      defaultPlacement === "LAW_CATEGORY" && defaultSlug !== "ALL"
        ? getPracticeAreaLabel(defaultSlug)
        : defaultPlacement === "LAWS"
        ? "Bare Acts & Statutes"
        : defaultPlacement === "COURTS"
        ? "Courts & Judicial Forums"
        : defaultPlacement === "JUDGMENTS"
        ? "Judgments & Precedents"
        : defaultPlacement === "BARE_ACTS"
        ? "Bare Acts & Statutes"
        : defaultPlacement === "LEGAL_DRAFTS"
        ? "Legal Drafts & Notices"
        : defaultPlacement === "JUDICIARY"
        ? "Judiciary Exams (PCS-J / DJS)"
        : defaultPlacement === "COLLEGES"
        ? "Law Colleges & NLUs"
        : defaultPlacement === "JOBS"
        ? "Legal Jobs & Internships"
        : defaultPlacement === "RESOURCES"
        ? "Legal Resources & Maxims"
        : defaultPlacement === "COURT_PROFILE"
        ? defaultSlug !== "ALL"
          ? `${getStateLabel(defaultSlug)} Courts`
          : "District Courts & Court Profiles"
        : "General & Chambers";

    setFormData({
      question: "",
      answer: "",
      category: defaultCategory,
      placement: defaultPlacement,
      targetSlug: defaultSlug,
      displayOrder: items.length + 1,
      isActive: true,
    });
    setShowForm(true);
  };

  const handleEdit = (item: FaqItem) => {
    setEditId(item._id);
    const resolvedSlug =
      item.placement === "COURT_PROFILE"
        ? normalizeStateFaqSlug(item.targetSlug) || "ALL"
        : normalizePracticeFaqSlug(item.targetSlug) || "ALL";
    setFormData({
      question: item.question || "",
      answer: item.answer || "",
      category: item.category || "General & Chambers",
      placement: item.placement || "BOTH",
      targetSlug: resolvedSlug,
      displayOrder: item.displayOrder ?? 0,
      isActive: item.isActive !== false,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.question.trim() || !formData.answer.trim()) {
      Swal.fire("Validation Error", "Both Question and Answer are required.", "warning");
      return;
    }

    setSaving(true);
    try {
      const payload: FaqPayload = {
        question: formData.question.trim(),
        answer: formData.answer.trim(),
        category: formData.category.trim() || "General & Chambers",
        placement: formData.placement,
        targetSlug:
          formData.placement === "LAW_CATEGORY"
            ? normalizePracticeFaqSlug(formData.targetSlug) || "ALL"
            : formData.placement === "COURT_PROFILE"
            ? normalizeStateFaqSlug(formData.targetSlug) || "ALL"
            : "",
        displayOrder: Number(formData.displayOrder) || 0,
        isActive: formData.isActive,
      };

      if (editId) {
        await updateFaq(editId, payload);
        Swal.fire({
          title: "Updated!",
          text: "FAQ updated successfully.",
          icon: "success",
          confirmButtonColor: "#0d1b3e",
          timer: 2200,
        });
      } else {
        await createFaq(payload);
        Swal.fire({
          title: "Created!",
          text: "New FAQ added successfully.",
          icon: "success",
          confirmButtonColor: "#0d1b3e",
          timer: 2200,
        });
      }
      resetForm();
      await loadData(false);
    } catch (err: any) {
      Swal.fire({
        title: "Error!",
        text: err.message || "Failed to save FAQ.",
        icon: "error",
        confirmButtonColor: "#0d1b3e",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item: FaqItem) => {
    try {
      await toggleFaqStatus(item._id);
      await loadData(false);
    } catch (err: any) {
      Swal.fire("Error", err.message || "Could not update FAQ status.", "error");
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: "Delete FAQ?",
      text: "This FAQ will be permanently removed from the website.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#0d1b3e",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await deleteFaq(id);
        Swal.fire({
          title: "Deleted!",
          text: "FAQ has been deleted.",
          icon: "success",
          confirmButtonColor: "#0d1b3e",
          timer: 2000,
        });
        await loadData(false);
      } catch (err: any) {
        Swal.fire({
          title: "Failed",
          text: err.message || "Could not delete FAQ.",
          icon: "error",
          confirmButtonColor: "#0d1b3e",
        });
      }
    }
  };

  const handleSort = (field: "displayOrder" | "question" | "category") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      const matchesSearch =
        !q ||
        item.question?.toLowerCase().includes(q) ||
        item.answer?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q);
      const matchesPlacement = placementFilter === "ALL" || item.placement === placementFilter;
      const matchesPracticeSlug =
        placementFilter !== "LAW_CATEGORY" ||
        practiceSlugFilter === "ALL" ||
        normalizePracticeFaqSlug(item.targetSlug) === practiceSlugFilter ||
        normalizePracticeFaqSlug(item.targetSlug) === "ALL";
      const itemStateSlug = normalizeStateFaqSlug(item.targetSlug);
      const matchesStateSlug =
        placementFilter !== "COURT_PROFILE" ||
        stateSlugFilter === "ALL_FILTER" ||
        (stateSlugFilter === "ALL"
          ? itemStateSlug === "ALL"
          : itemStateSlug === stateSlugFilter || itemStateSlug === "ALL");
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" ? item.isActive !== false : item.isActive === false);
      return (
        matchesSearch &&
        matchesPlacement &&
        matchesPracticeSlug &&
        matchesStateSlug &&
        matchesStatus
      );
    });
  }, [items, searchQuery, placementFilter, practiceSlugFilter, stateSlugFilter, statusFilter]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      let valA: string | number = a[sortField] ?? "";
      let valB: string | number = b[sortField] ?? "";

      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredItems, sortField, sortOrder]);

  const totalItems = sortedItems.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedItems = useMemo(() => {
    return sortedItems.slice(startIndex, startIndex + pageSize);
  }, [sortedItems, startIndex, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const activeCount = items.filter((i) => i.isActive !== false).length;
  const homeCount = items.filter(
    (i) => i.isActive !== false && (i.placement === "HOME" || i.placement === "BOTH" || i.placement === "ALL_PAGES")
  ).length;
  const aboutCount = items.filter(
    (i) => i.isActive !== false && (i.placement === "ABOUT" || i.placement === "BOTH" || i.placement === "ALL_PAGES")
  ).length;
  const lawsCount = items.filter(
    (i) => i.isActive !== false && (i.placement === "LAWS" || i.placement === "LAW_CATEGORY" || i.placement === "ALL_PAGES")
  ).length;
  const courtsCount = items.filter(
    (i) =>
      i.isActive !== false &&
      (i.placement === "COURTS" || i.placement === "COURT_PROFILE" || i.placement === "ALL_PAGES")
  ).length;

  return (
    <div className="w-full space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold font-serif text-[#0d1b3e] flex items-center gap-2">
            <HelpCircle className="text-[#c9a84c]" size={24} /> Manage Dynamic FAQs
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Create, edit, reorder, and toggle FAQs displayed at the bottom of Home, About Us, Laws (/laws), Practice Areas (/laws/[slug]), Courts (/courts), State &amp; Court Profiles (/courts/[state]/...), Judgments (/judgments), Bare Acts (/bare-acts), Legal Drafts (/legal-drafts), Judiciary (/judiciary), Law Colleges (/colleges), Jobs (/jobs), and Resources (/resources).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => loadData(true)}
            className="p-2.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer"
            title="Refresh FAQs"
          >
            <RefreshCw size={17} className={loading ? "animate-spin text-[#c9a84c]" : ""} />
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="bg-[#0d1b3e] hover:bg-[#1a2b5e] text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all shadow-md cursor-pointer"
          >
            <Plus size={18} /> Add New FAQ
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total FAQs</p>
            <p className="text-2xl font-bold text-[#0d1b3e] mt-1">{items.length}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#0d1b3e]/5 text-[#0d1b3e] flex items-center justify-center">
            <HelpCircle size={20} />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Active Live</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{activeCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Check size={20} />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#9a7620] uppercase tracking-wider">On Home Page</p>
            <p className="text-2xl font-bold text-[#0d1b3e] mt-1">{homeCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#c9a84c]/15 text-[#9a7620] flex items-center justify-center">
            <Layers size={20} />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">On About Us Page</p>
            <p className="text-2xl font-bold text-[#0d1b3e] mt-1">{aboutCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Layers size={20} />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Laws &amp; Practice Routes</p>
            <p className="text-2xl font-bold text-[#0d1b3e] mt-1">{lawsCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Layers size={20} />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-teal-700 uppercase tracking-wider">On Courts Page</p>
            <p className="text-2xl font-bold text-[#0d1b3e] mt-1">{courtsCount}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Layers size={20} />
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden my-8">
            <div className="bg-[#0d1b3e] text-white px-6 py-4 flex items-center justify-between">
              <h2 className="text-base font-serif font-bold text-[#c9a84c] uppercase tracking-wider flex items-center gap-2">
                <HelpCircle size={18} />
                {editId ? "Edit FAQ" : "Add New FAQ"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Question *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. What is an Advocate-on-Record (AOR) at the Supreme Court?"
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-black outline-none focus:border-[#c9a84c]"
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Answer *
                </label>
                <textarea
                  required
                  rows={5}
                  placeholder="Write a clear, accurate, BCI-compliant response..."
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-black outline-none focus:border-[#c9a84c]"
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    list="faq-categories-list"
                    placeholder="e.g. Supreme Court & AOR"
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-black outline-none focus:border-[#c9a84c]"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                  <datalist id="faq-categories-list">
                    {SUGGESTED_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Page Placement *
                  </label>
                  <select
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-black outline-none focus:border-[#c9a84c]"
                    value={formData.placement}
                    onChange={(e) =>
                      setFormData({ ...formData, placement: e.target.value as FaqPlacement })
                    }
                  >
                    <option value="BOTH">Home &amp; About Us (Both)</option>
                    <option value="HOME">Home Page Only</option>
                    <option value="ABOUT">About Us Page Only</option>
                    <option value="LAWS">Laws Main Page (/laws)</option>
                    <option value="LAW_CATEGORY">Practice Area Route (/laws/[slug])</option>
                    <option value="COURTS">Courts Page Only (/courts)</option>
                    <option value="COURT_PROFILE">District Courts &amp; Court Profiles (/courts/...)</option>
                    <option value="JUDGMENTS">Judgments Page Only (/judgments)</option>
                    <option value="BARE_ACTS">Bare Acts Page Only (/bare-acts)</option>
                    <option value="LEGAL_DRAFTS">Legal Drafts Page Only (/legal-drafts)</option>
                    <option value="JUDICIARY">Judiciary Page Only (/judiciary)</option>
                    <option value="COLLEGES">Law Colleges Page Only (/colleges)</option>
                    <option value="JOBS">Jobs &amp; Internships Page (/jobs)</option>
                    <option value="RESOURCES">Resources Page Only (/resources)</option>
                    <option value="ALL_PAGES">All Pages (Home, About, Laws, Practice Areas, Courts, Judgments, Bare Acts, Drafts, Judiciary, Colleges, Jobs &amp; Resources)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-black outline-none focus:border-[#c9a84c]"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({ ...formData, displayOrder: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              {formData.placement === "COURT_PROFILE" && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Target State / Union Territory (/courts/[state]) *
                  </label>
                  <select
                    className="w-full p-2.5 border border-cyan-200 bg-cyan-50/40 rounded-lg text-sm text-black outline-none focus:border-[#c9a84c]"
                    value={normalizeStateFaqSlug(formData.targetSlug) || "ALL"}
                    onChange={(e) => {
                      const nextSlug = e.target.value;
                      setFormData({
                        ...formData,
                        targetSlug: nextSlug,
                        category:
                          nextSlug !== "ALL"
                            ? `${getStateLabel(nextSlug)} Courts`
                            : "District Courts & Court Profiles",
                      });
                    }}
                  >
                    <option value="ALL">
                      All States &amp; Court Profiles (Shared across all /courts/*)
                    </option>
                    {statesList.map((st) => (
                      <option key={st.slug} value={st.slug}>
                        {st.name} (/courts/{st.slug})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-gray-500 mt-1">
                    State-specific FAQs appear on that State&apos;s page and all its District Court profiles alongside shared FAQs.
                  </p>
                </div>
              )}

              {formData.placement === "LAW_CATEGORY" && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Target Practice Area Page (/laws/[slug]) *
                  </label>
                  <select
                    className="w-full p-2.5 border border-indigo-200 bg-indigo-50/40 rounded-lg text-sm text-black outline-none focus:border-[#c9a84c]"
                    value={formData.targetSlug || "ALL"}
                    onChange={(e) => {
                      const nextSlug = e.target.value;
                      setFormData({
                        ...formData,
                        targetSlug: nextSlug,
                        category:
                          nextSlug !== "ALL"
                            ? getPracticeAreaLabel(nextSlug)
                            : formData.category,
                      });
                    }}
                  >
                    {PRACTICE_AREA_FAQ_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} ({opt.route})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="faqIsActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#0d1b3e] cursor-pointer"
                />
                <label htmlFor="faqIsActive" className="text-sm font-bold text-[#0d1b3e] cursor-pointer">
                  Active &amp; Visible on Public Website
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2.5 border border-gray-300 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#0d1b3e] hover:bg-[#1a2b5e] text-white px-7 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : editId ? "Update FAQ" : "Save FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-[#0d1b3e] font-bold outline-none focus:border-[#c9a84c]"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <select
              value={placementFilter}
              onChange={(e) => {
                const next = e.target.value as "ALL" | FaqPlacement;
                setPlacementFilter(next);
                if (next !== "LAW_CATEGORY") setPracticeSlugFilter("ALL");
                if (next !== "COURT_PROFILE") setStateSlugFilter("ALL_FILTER");
                setCurrentPage(1);
              }}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-[#0d1b3e] font-semibold outline-none focus:border-[#c9a84c]"
            >
              <option value="ALL">All Placements</option>
              <option value="BOTH">Home &amp; About Us</option>
              <option value="HOME">Home Page Only</option>
              <option value="ABOUT">About Us Only</option>
              <option value="LAWS">Laws Main Page (/laws)</option>
              <option value="LAW_CATEGORY">Practice Area Routes (/laws/...)</option>
              <option value="COURTS">Courts Page Only (/courts)</option>
              <option value="COURT_PROFILE">District Courts &amp; Court Profiles (/courts/...)</option>
              <option value="JUDGMENTS">Judgments Page Only (/judgments)</option>
              <option value="BARE_ACTS">Bare Acts Page Only (/bare-acts)</option>
              <option value="LEGAL_DRAFTS">Legal Drafts Page Only (/legal-drafts)</option>
              <option value="JUDICIARY">Judiciary Page Only (/judiciary)</option>
              <option value="COLLEGES">Law Colleges Page Only (/colleges)</option>
              <option value="JOBS">Jobs &amp; Internships Page (/jobs)</option>
              <option value="RESOURCES">Resources Page Only (/resources)</option>
              <option value="ALL_PAGES">All Pages</option>
            </select>

            {placementFilter === "COURT_PROFILE" && (
              <select
                value={stateSlugFilter}
                onChange={(e) => {
                  setStateSlugFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-cyan-200 bg-cyan-50/40 rounded-lg px-3 py-1.5 text-sm text-[#0d1b3e] font-semibold outline-none focus:border-[#c9a84c]"
              >
                <option value="ALL_FILTER">All States &amp; Profiles</option>
                <option value="ALL">Shared Only (All States)</option>
                {statesList.map((st) => (
                  <option key={st.slug} value={st.slug}>
                    {st.name} (State + Shared)
                  </option>
                ))}
              </select>
            )}

            {placementFilter === "LAW_CATEGORY" && (
              <select
                value={practiceSlugFilter}
                onChange={(e) => {
                  setPracticeSlugFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-indigo-200 bg-indigo-50/40 rounded-lg px-3 py-1.5 text-sm text-[#0d1b3e] font-semibold outline-none focus:border-[#c9a84c]"
              >
                <option value="ALL">All 12 Practice Area Routes</option>
                {PRACTICE_AREA_FAQ_OPTIONS.filter((o) => o.value !== "ALL").map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE");
                setCurrentPage(1);
              }}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-[#0d1b3e] font-semibold outline-none focus:border-[#c9a84c]"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Hidden / Inactive</option>
            </select>
          </div>

          <div className="relative w-full lg:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search question, answer, category..."
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm text-[#0d1b3e] placeholder-gray-400 outline-none focus:border-[#c9a84c] transition-all"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center min-h-[260px]">
            <div className="flex items-center gap-3 text-gray-500 font-medium">
              <RefreshCw className="animate-spin" size={20} /> Loading FAQs...
            </div>
          </div>
        ) : paginatedItems.length === 0 ? (
          <div className="p-12 text-center text-gray-500 space-y-2">
            <p className="text-base font-bold text-[#0d1b3e]">No matching FAQs found.</p>
            <p className="text-xs text-gray-400">
              Try clearing your filters or click &quot;Add New FAQ&quot; to create one.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th
                    onClick={() => handleSort("displayOrder")}
                    className="p-4 font-bold text-xs uppercase tracking-wider text-[#0d1b3e] cursor-pointer hover:bg-gray-100 transition-colors w-20"
                  >
                    <div className="flex items-center gap-1">
                      <span>Order</span>
                      {sortField === "displayOrder" ? (
                        sortOrder === "asc" ? (
                          <ChevronUp size={14} className="text-[#c9a84c]" />
                        ) : (
                          <ChevronDown size={14} className="text-[#c9a84c]" />
                        )
                      ) : (
                        <ArrowUpDown size={13} className="text-gray-400" />
                      )}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("question")}
                    className="p-4 font-bold text-xs uppercase tracking-wider text-[#0d1b3e] cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Question &amp; Answer</span>
                      {sortField === "question" ? (
                        sortOrder === "asc" ? (
                          <ChevronUp size={14} className="text-[#c9a84c]" />
                        ) : (
                          <ChevronDown size={14} className="text-[#c9a84c]" />
                        )
                      ) : (
                        <ArrowUpDown size={13} className="text-gray-400" />
                      )}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("category")}
                    className="p-4 font-bold text-xs uppercase tracking-wider text-[#0d1b3e] cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-1">
                      <span>Category</span>
                      {sortField === "category" ? (
                        sortOrder === "asc" ? (
                          <ChevronUp size={14} className="text-[#c9a84c]" />
                        ) : (
                          <ChevronDown size={14} className="text-[#c9a84c]" />
                        )
                      ) : (
                        <ArrowUpDown size={13} className="text-gray-400" />
                      )}
                    </div>
                  </th>
                  <th className="p-4 font-bold text-xs uppercase tracking-wider text-[#0d1b3e]">
                    Placement
                  </th>
                  <th className="p-4 font-bold text-xs uppercase tracking-wider text-[#0d1b3e]">
                    Status
                  </th>
                  <th className="p-4 font-bold text-xs uppercase tracking-wider text-[#0d1b3e] text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedItems.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-4 font-mono text-xs font-bold text-gray-500">
                      #{item.displayOrder ?? 0}
                    </td>
                    <td className="p-4 max-w-lg">
                      <p className="font-bold text-[#0d1b3e] text-sm leading-snug">
                        {item.question}
                      </p>
                      <p className="text-xs text-gray-600 line-clamp-2 mt-1">
                        {item.answer}
                      </p>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-[#0d1b3e]/5 border border-[#0d1b3e]/10 text-[#0d1b3e] text-[11px] font-bold rounded-md whitespace-nowrap">
                        {item.category || "General"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-md whitespace-nowrap inline-block ${
                          PLACEMENT_BADGE_CLASSES[item.placement] || "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {item.placement === "LAW_CATEGORY"
                          ? `Practice: ${getPracticeAreaLabel(item.targetSlug)}`
                          : item.placement === "COURT_PROFILE"
                          ? normalizeStateFaqSlug(item.targetSlug) === "ALL"
                            ? "Courts: All States & Profiles"
                            : `State: ${getStateLabel(item.targetSlug)}`
                          : PLACEMENT_LABELS[item.placement] || item.placement}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          item.isActive !== false
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                        title="Click to toggle visibility"
                      >
                        {item.isActive !== false ? (
                          <>
                            <Check size={12} /> Active
                          </>
                        ) : (
                          "Hidden"
                        )}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="p-2 text-[#0d1b3e] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                        title="Edit FAQ"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete FAQ"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100 text-sm text-gray-600 font-medium">
          <div>
            Showing{" "}
            <span className="font-bold text-[#0d1b3e]">
              {totalItems > 0 ? startIndex + 1 : 0}
            </span>{" "}
            to{" "}
            <span className="font-bold text-[#0d1b3e]">
              {Math.min(startIndex + pageSize, totalItems)}
            </span>{" "}
            of <span className="font-bold text-[#0d1b3e]">{totalItems}</span> entries
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-bold text-[#0d1b3e] px-3 py-1.5 bg-gray-100 rounded-lg">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors cursor-pointer"
              title="Next Page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
