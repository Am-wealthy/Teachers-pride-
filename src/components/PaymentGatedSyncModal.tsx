import React, { useState, useEffect, useMemo } from "react";
import {
  Lock,
  Loader2,
  ShieldCheck,
  ArrowRight,
  X,
} from "lucide-react";
import { StudentComputed, ClassMetadata, StudentRaw, SchoolAccount } from "../types";
import { computeAnnualClassResults } from "../utils/gradeEngine";
import { getSchoolScopedData } from "../utils/supabaseClient";
import { safeLocalStorage } from "../utils/safeStorage";

interface PaymentGatedSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentRaw[];
  computedStudents: StudentComputed[];
  subjects: string[];
  metadata: ClassMetadata;
  activeSchool: SchoolAccount | null;
  onPaymentSuccess?: (transactionRef?: string) => void;
}

export const PENDING_PAYSTACK_SESSION_KEY = "tp_pending_paystack_session";

export const PaymentGatedSyncModal: React.FC<PaymentGatedSyncModalProps> = ({
  isOpen,
  onClose,
  students,
  computedStudents,
  subjects,
  metadata,
  activeSchool,
}) => {
  const [isInitiatingPayment, setIsInitiatingPayment] = useState(false);
  const [transactionRef, setTransactionRef] = useState<string>("");
  const [checkoutUrl, setCheckoutUrl] = useState<string>("");
  const [fallbackCheckoutUrl, setFallbackCheckoutUrl] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const studentCount = Math.max(students.length, computedStudents.length);

  // Live per-student price set by Super Admin for this school
  const [liveUnitPrice, setLiveUnitPrice] = useState<number>(() => {
    if (activeSchool?.priceSyncOnly !== undefined && Number(activeSchool.priceSyncOnly) >= 0) {
      return Number(activeSchool.priceSyncOnly);
    }
    return 1000;
  });

  useEffect(() => {
    if (activeSchool?.priceSyncOnly !== undefined && Number(activeSchool.priceSyncOnly) >= 0) {
      setLiveUnitPrice(Number(activeSchool.priceSyncOnly));
    }
    if (activeSchool?.id) {
      fetch(`/api/schools/${activeSchool.id}/pricing`)
        .then(async (res) => {
          const txt = await res.text();
          return txt && txt.trim() ? JSON.parse(txt) : {};
        })
        .then((data) => {
          if (data && data.success && typeof data.priceSyncOnly === "number") {
            setLiveUnitPrice(data.priceSyncOnly);
          }
        })
        .catch(() => {});
    }
  }, [activeSchool?.id, activeSchool?.priceSyncOnly, isOpen]);

  const pricePerStudent = liveUnitPrice;
  const totalAmountNaira = studentCount * pricePerStudent;

  const firstStudent: StudentComputed | undefined = computedStudents[0];
  const firstStudentRaw: StudentRaw | undefined = students[0];

  const schoolName = (
    metadata.schoolName ||
    activeSchool?.schoolName ||
    "Kings and Queens Secondary School"
  ).toUpperCase();
  const schoolAddress = (
    metadata.schoolAddress ||
    activeSchool?.schoolAddress ||
    ""
  ).toUpperCase();
  const lga = metadata.lga || activeSchool?.lga || "";
  const state = metadata.state || activeSchool?.state || "";
  const lgaStateStr = [lga ? `${lga} L.G.A` : "", state ? `${state} STATE` : ""]
    .filter(Boolean)
    .join(" ");
  const accountDetails =
    metadata.accountDetails ||
    activeSchool?.schoolContact ||
    "";
  const schoolLogo =
    (activeSchool?.schoolLogo && activeSchool.schoolLogo.trim()) ||
    (metadata.schoolLogoUrl && metadata.schoolLogoUrl.trim()) ||
    "/assets/aistudio/Gemini_Generated_Image_f07f90297e115874_0758ee8a.jpeg";

  const getOrd = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const isThirdTerm =
    (metadata.term || "").toLowerCase().includes("3") ||
    (metadata.term || "").toLowerCase().includes("third");

  const storedTerm1: StudentRaw[] = useMemo(() => {
    const schoolId = activeSchool?.id || "";
    const className = metadata.className || "";
    const key1 = `class_term_${className}_1st_term`.toLowerCase().replace(/[^a-z0-9]/g, "_");
    let res: StudentRaw[] = schoolId ? getSchoolScopedData<StudentRaw[]>(schoolId, key1, []) : [];
    if (!res || res.length === 0) {
      try {
        const local = localStorage.getItem(`tp_${key1}`);
        if (local) res = JSON.parse(local);
      } catch {}
    }
    return Array.isArray(res) ? res : [];
  }, [activeSchool?.id, metadata.className]);

  const storedTerm2: StudentRaw[] = useMemo(() => {
    const schoolId = activeSchool?.id || "";
    const className = metadata.className || "";
    const key2 = `class_term_${className}_2nd_term`.toLowerCase().replace(/[^a-z0-9]/g, "_");
    let res: StudentRaw[] = schoolId ? getSchoolScopedData<StudentRaw[]>(schoolId, key2, []) : [];
    if (!res || res.length === 0) {
      try {
        const local = localStorage.getItem(`tp_${key2}`);
        if (local) res = JSON.parse(local);
      } catch {}
    }
    return Array.isArray(res) ? res : [];
  }, [activeSchool?.id, metadata.className]);

  const annualResultsMap = useMemo(() => {
    if (!isThirdTerm || !firstStudent) return {};
    return computeAnnualClassResults(students, computedStudents, subjects, storedTerm1, storedTerm2);
  }, [isThirdTerm, students, computedStudents, subjects, firstStudent, storedTerm1, storedTerm2]);

  const firstStudentAnnual = firstStudent ? annualResultsMap[firstStudent.id] : undefined;

  const subjectRankMap = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    subjects.forEach((subj) => {
      const scoredList = computedStudents
        .map((cs) => {
          const r = cs.subjectResults?.[subj];
          const t =
            r?.total !== undefined
              ? Number(r.total)
              : (Number(r?.test) || 0) + (Number(r?.exam) || 0);
          return { id: cs.id, total: t };
        })
        .filter((item) => item.total > 0)
        .sort((a, b) => b.total - a.total);

      const ranks: Record<string, number> = {};
      scoredList.forEach((item, idx) => {
        ranks[item.id] = idx + 1;
      });
      map[subj] = ranks;
    });
    return map;
  }, [subjects, computedStudents]);

  const avgVal = firstStudent ? firstStudent.averagePercentage : 0;
  const teacherComment =
    avgVal >= 70
      ? "An outstanding performance! Shows commendable focus, discipline, and exceptional academic brilliance."
      : avgVal >= 55
      ? "Satisfactory work. More diligence and structured study time in quantitative subjects will elevate performance."
      : avgVal >= 40
      ? "A fair performance. Encouraged to work harder on weaker areas next term."
      : "Needs serious improvement and extra academic guidance.";

  const principalComment =
    avgVal >= 70
      ? "An excellent result. Keep up the high standard."
      : avgVal >= 55
      ? "Promoted with advice to redouble efforts, particularly in core examination subjects."
      : avgVal >= 40
      ? "A commendable effort and satisfactory progress."
      : "Advised to repeat or seek intensive remediation.";

  // Preload Paystack checkout session in background so "Subscribe Now" navigates immediately
  useEffect(() => {
    if (!isOpen || studentCount <= 0) return;

    let isSubscribed = true;
    setErrorMessage("");
    setCheckoutUrl("");
    setFallbackCheckoutUrl("");
    setTransactionRef("");

    const schoolId = activeSchool?.id || metadata?.schoolId || "";
    const schoolNameResolved = activeSchool?.schoolName || metadata?.schoolName || "School";
    const email = metadata?.adminEmail || activeSchool?.adminEmail || "boboike600@gmail.com";

    fetch("/api/paystack/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: totalAmountNaira,
        email,
        studentCount,
        className: metadata?.className || "Class",
        schoolId,
        schoolName: schoolNameResolved,
        teacherName: metadata?.teacherName || "Class Teacher",
        term: metadata?.term || "1st Term",
        isPublicLinkTier: Boolean(activeSchool?.publicLookupEnabled),
      }),
    })
      .then(async (res) => {
        const txt = await res.text();
        try {
          return txt && txt.trim() ? JSON.parse(txt) : {};
        } catch {
          return {};
        }
      })
      .then((data) => {
        if (!isSubscribed) return;
        if (data?.success && data?.checkout_url) {
          setCheckoutUrl(data.checkout_url);
          if (data.transaction_ref) {
            setTransactionRef(data.transaction_ref);
          }
        }
      })
      .catch(() => {});

    return () => {
      isSubscribed = false;
    };
  }, [
    isOpen,
    activeSchool?.id,
    activeSchool?.publicLookupEnabled,
    metadata?.className,
    metadata?.term,
    studentCount,
    totalAmountNaira,
  ]);

  const persistPendingSession = (ref: string) => {
    try {
      safeLocalStorage.setItem(
        PENDING_PAYSTACK_SESSION_KEY,
        JSON.stringify({
          transactionRef: ref,
          schoolId: activeSchool?.id || metadata.schoolId || "",
          className: metadata.className || "Class",
          term: metadata.term || "1st Term",
          academicYear: metadata.academicYear || "2025/2026",
          subjects,
          students,
          metadata,
          savedAt: Date.now(),
        })
      );
    } catch {}
  };

  const navigateToPaystackUrl = (url: string) => {
    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }

    if (inIframe) {
      let navigatedTop = false;
      try {
        if (window.top) {
          window.top.location.href = url;
          navigatedTop = true;
        }
      } catch {
        navigatedTop = false;
      }

      if (!navigatedTop) {
        setFallbackCheckoutUrl(url);
        setIsInitiatingPayment(false);
        return;
      }

      setTimeout(() => {
        setFallbackCheckoutUrl(url);
        setIsInitiatingPayment(false);
      }, 900);
      return;
    }

    window.location.href = url;
    setTimeout(() => {
      setFallbackCheckoutUrl(url);
      setIsInitiatingPayment(false);
    }, 1500);
  };

  // Immediately send user to Paystack checkout when "Subscribe Now" is clicked
  const handleSubscribeNow = async () => {
    setErrorMessage("");
    setFallbackCheckoutUrl("");

    if (checkoutUrl) {
      setIsInitiatingPayment(true);
      persistPendingSession(transactionRef);
      navigateToPaystackUrl(checkoutUrl);
      return;
    }

    setIsInitiatingPayment(true);
    try {
      const email = metadata.adminEmail || activeSchool?.adminEmail || "boboike600@gmail.com";
      const res = await fetch("/api/paystack/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: totalAmountNaira,
          email,
          studentCount,
          className: metadata.className || "Class",
          schoolId: activeSchool?.id || metadata.schoolId || "",
          schoolName: activeSchool?.schoolName || metadata.schoolName || "School",
          teacherName: metadata.teacherName || "Class Teacher",
          term: metadata.term || "1st Term",
          isPublicLinkTier: Boolean(activeSchool?.publicLookupEnabled),
        }),
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText && rawText.trim() ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }
      if (!res.ok || !data.success || !data.checkout_url) {
        throw new Error(data.error || "Could not connect to Paystack. Please try again.");
      }

      const resolvedRef = String(data.transaction_ref || transactionRef || "");
      setTransactionRef(resolvedRef);
      setCheckoutUrl(data.checkout_url);
      persistPendingSession(resolvedRef);
      navigateToPaystackUrl(data.checkout_url);
    } catch (err: any) {
      setErrorMessage(
        err?.message || "Failed to connect to Paystack. Please check your internet connection and try again."
      );
      setIsInitiatingPayment(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#0B0F19]/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-[#111827] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] max-w-[calc(100vw-16px)]">

        {/* Clean Header */}
        <div className="bg-[#111827] px-4 py-4 sm:px-6 sm:py-5 border-b border-white/[0.08] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-white tracking-tight">
              First Student Calculated Result
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 tabular-nums">
              Showing only the calculated result for {firstStudent?.name || "Student 1"} ({metadata.className || "Class"} &bull; {metadata.term || "1st Term"}).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: 1st Person's Result + Per-Student Fee Explanation */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 bg-slate-950/60 space-y-4">
          {firstStudent ? (
            <div className="overflow-x-auto p-2 sm:p-4 bg-slate-950/70 rounded-xl">
              <div
                className="sample-preview-card printable-card bg-white text-black border-2 border-black p-4 sm:p-6 min-w-[760px] font-sans text-xs shadow-2xl rounded-sm"
              >
                {/* School Header */}
                <div
                  className="grid grid-cols-12 items-center pb-2 border-b-2 border-black"
                >
                  <div className="col-span-3 flex items-center gap-2">
                    {schoolLogo ? (
                      <img
                        src={schoolLogo}
                        alt="Crest"
                        className="w-10 h-10 object-contain rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/assets/aistudio/Gemini_Generated_Image_f07f90297e115874_0758ee8a.jpeg";
                        }}
                      />
                    ) : (
                      <span
                        className="text-xs font-black text-black uppercase tracking-tight"
                      >
                        {schoolName.slice(0, 16)}
                      </span>
                    )}
                  </div>

                  <div className="col-span-9 text-center space-y-0.5">
                    <h2
                      className="text-base sm:text-lg font-black tracking-wide text-black uppercase leading-snug"
                    >
                      {schoolName}
                    </h2>
                    {schoolAddress && (
                      <p
                        className="text-xs font-bold text-black leading-tight uppercase"
                      >
                        {schoolAddress}
                      </p>
                    )}
                    {lgaStateStr && (
                      <p
                        className="text-xs font-bold text-black leading-tight uppercase"
                      >
                        {lgaStateStr}
                      </p>
                    )}
                  </div>
                </div>

                {/* Official Report Card Banner */}
                <div
                  className="banner-green my-2 bg-[#043b22] text-white font-black text-xs sm:text-sm text-center py-1.5 px-6 uppercase tracking-wider mx-auto max-w-md border-2 border-black shadow-sm"
                >
                  OFFICIAL TERMLY REPORT CARD
                </div>

                {/* Student Biodata Rows */}
                <div
                  className="text-xs text-black font-bold space-y-1 my-2"
                >
                  <div className="flex justify-between items-center py-0.5">
                    <span>
                      NAME:{" "}
                      <span className="font-black text-black uppercase">
                        {firstStudent.name}
                      </span>
                    </span>
                    <span className="space-x-4">
                      <span>
                        Gender:{" "}
                        <span className="font-black text-black uppercase">
                          {firstStudent.gender
                            ? firstStudent.gender.toUpperCase().startsWith("F")
                              ? "FEMALE"
                              : "MALE"
                            : "FEMALE"}
                        </span>
                      </span>
                      <span>
                        Class:{" "}
                        <span className="font-black text-black">
                          {metadata.className || "Class Broadsheet"}
                        </span>
                      </span>
                    </span>
                  </div>

                  <div
                    className="flex justify-between items-center py-1 border-t-2 border-black text-xs tabular-nums"
                  >
                    <span>
                      Term:{" "}
                      <span className="font-black text-black">
                        {metadata.term || "Not Specified"}
                      </span>
                    </span>
                    <span>
                      Session:{" "}
                      <span className="font-black text-black">
                        {metadata.academicYear || "2025/2026"}
                      </span>
                    </span>
                    <span>
                      Total score:{" "}
                      <span className="result-number font-black text-black text-sm">
                        {firstStudent.grandTotal > 0 ? firstStudent.grandTotal : ""}
                      </span>
                    </span>
                    <span>
                      Average:{" "}
                      <span className="result-number font-black text-black text-sm">
                        {firstStudent.grandTotal > 0 ? `${firstStudent.averagePercentage.toFixed(1)}%` : ""}
                      </span>
                    </span>
                    <span>
                      Position:{" "}
                      <span className="result-number font-black text-black text-sm">
                        {firstStudent.grandTotal > 0 ? getOrd(firstStudent.classPosition) : ""}
                      </span>
                    </span>
                  </div>

                  <div
                    className="py-1 border-t-2 border-black text-xs"
                  >
                    <span>
                      Next Term Begins:{" "}
                      <span className="font-black text-black">
                        {metadata.nextTermResumption || "13/1/26"}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="h-1.5" />

                {/* Academic Performance Breakdown Table */}
                <div
                  className="overflow-x-auto my-2 border-2 border-black"
                >
                  <table
                    className="w-full text-xs text-center border-collapse border-2 border-black text-black bg-white tabular-nums"
                  >
                    <thead>
                      <tr
                        className="bg-slate-100 border-b-2 border-black font-black text-black"
                      >
                        <th
                          rowSpan={2}
                          className="result-subject py-2 px-2.5 text-left border-2 border-black text-black font-black min-w-[200px] text-xs bg-slate-100"
                        >
                          Subjects
                        </th>
                        <th
                          colSpan={4}
                          className="py-1.5 px-2 text-center border-2 border-black text-black font-black text-xs bg-slate-100"
                        >
                          Continuous Assessment
                        </th>
                        <th
                          className="py-1.5 px-1.5 text-center border-2 border-black text-black font-black w-12 text-xs bg-slate-100"
                        >
                          C / A
                        </th>
                        <th
                          className="py-1.5 px-1.5 text-center border-2 border-black text-black font-black w-12 text-xs bg-slate-100"
                        >
                          Exam
                        </th>
                        <th
                          className="py-1.5 px-1.5 text-center border-2 border-black text-black font-black w-14 text-xs bg-slate-100"
                        >
                          Total
                        </th>
                        <th
                          rowSpan={2}
                          className="py-1.5 px-1.5 text-center border-2 border-black text-black font-black w-14 text-xs bg-slate-100"
                        >
                          Position
                        </th>
                        <th
                          rowSpan={2}
                          className="py-1.5 px-1.5 text-center border-2 border-black text-black font-black w-12 text-xs bg-slate-100"
                        >
                          Grade
                        </th>
                        <th
                          rowSpan={2}
                          className="py-1.5 px-2 text-center border-2 border-black text-black font-black w-24 text-xs bg-slate-100"
                        >
                          Remark
                        </th>
                      </tr>
                      <tr
                        className="bg-slate-100 border-b-2 border-black text-xs font-black text-black"
                      >
                        <th className="result-number py-1 px-1 border-2 border-black text-black font-black w-9 bg-slate-100 text-center text-xs">5</th>
                        <th className="result-number py-1 px-1 border-2 border-black text-black font-black w-9 bg-slate-100 text-center text-xs">10</th>
                        <th className="result-number py-1 px-1 border-2 border-black text-black font-black w-9 bg-slate-100 text-center text-xs">15</th>
                        <th className="result-number py-1 px-1 border-2 border-black text-black font-black w-9 bg-slate-100 text-center text-xs">10</th>
                        <th className="result-number py-1 px-1 border-2 border-black text-black font-black w-12 bg-slate-100 text-center text-xs">40</th>
                        <th className="result-number py-1 px-1 border-2 border-black text-black font-black w-12 bg-slate-100 text-center text-xs">60</th>
                        <th className="result-number py-1 px-1 border-2 border-black text-black font-black w-14 bg-slate-100 text-center text-xs">100</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {subjects.map((subj, sIdx) => {
                        const res = firstStudent.subjectResults[subj] || ({} as any);
                        const rawTest =
                          res.test !== undefined && res.test !== ""
                            ? Number(res.test)
                            : firstStudentRaw?.scores?.[subj]?.test !== undefined
                            ? Number(firstStudentRaw.scores[subj].test)
                            : null;
                        const rawExam =
                          res.exam !== undefined && res.exam !== ""
                            ? Number(res.exam)
                            : firstStudentRaw?.scores?.[subj]?.exam !== undefined
                            ? Number(firstStudentRaw.scores[subj].exam)
                            : null;
                        const hasTaken = rawTest !== null || rawExam !== null;
                        const testVal = rawTest ?? 0;
                        const examVal = rawExam ?? 0;
                        const tot =
                          res.total !== undefined ? Number(res.total) : hasTaken ? testVal + examVal : 0;

                        let ca1: any = "";
                        let ca2: any = "";
                        let ca3: any = "";
                        let ca4: any = "";
                        if (hasTaken && testVal > 0) {
                          ca1 = Math.round((testVal / 40) * 5) || "";
                          ca2 = Math.round((testVal / 40) * 10) || "";
                          ca3 = Math.round((testVal / 40) * 15) || "";
                          ca4 =
                            testVal - (Number(ca1) || 0) - (Number(ca2) || 0) - (Number(ca3) || 0) ||
                            "";
                        }

                        let gr = "F";
                        let rem = "Fail";
                        if (tot >= 70) {
                          gr = "A";
                          rem = "Distinction";
                        } else if (tot >= 60) {
                          gr = "B";
                          rem = "Very Good";
                        } else if (tot >= 55) {
                          gr = "C";
                          rem = "Credit";
                        } else if (tot >= 40) {
                          gr = "P";
                          rem = "Pass";
                        }

                        const subjRank = subjectRankMap[subj]?.[firstStudent.id];
                        const subjPosition = hasTaken && subjRank ? getOrd(subjRank) : "";

                        return (
                          <tr
                            key={`sheet-row-${subj}-${sIdx}`}
                            className="border-b-2 border-black bg-white"
                          >
                            <td className="result-subject py-1.5 px-2.5 text-left font-black border-2 border-black text-black min-w-[200px] text-xs bg-white">
                              {sIdx + 1}. {subj}
                            </td>
                            <td className="result-number py-1.5 px-1 border-2 border-black text-xs font-black text-black text-center bg-white">{hasTaken ? ca1 : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black text-xs font-black text-black text-center bg-white">{hasTaken ? ca2 : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black text-xs font-black text-black text-center bg-white">{hasTaken ? ca3 : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black text-xs font-black text-black text-center bg-white">{hasTaken ? ca4 : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black font-black text-black text-xs text-center bg-white">{hasTaken && testVal > 0 ? testVal : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black font-black text-black text-xs text-center bg-white">{hasTaken && examVal > 0 ? examVal : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black font-black text-black text-xs text-center bg-white">{hasTaken && tot > 0 ? tot : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black text-xs font-black text-black text-center bg-white">{hasTaken && tot > 0 ? subjPosition : ""}</td>
                            <td className="result-number py-1.5 px-1 border-2 border-black font-black text-black text-xs text-center bg-white">{hasTaken && tot > 0 ? gr : ""}</td>
                            <td className="py-1.5 px-2 border-2 border-black text-left font-black text-black text-xs bg-white">{hasTaken && tot > 0 ? rem : ""}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Key to Grades */}
                <div
                  className="text-xs font-bold text-black py-1.5 px-2 border-2 border-black bg-slate-50 my-2"
                >
                  Key to Grades: A.(Distinction) = 70% &amp; above, C.(Credit) = 55 - 69%, P.(Pass) = 40 - 54%, F.(Fail) = Below 40%
                </div>

                {/* Affective & Psychomotor Rating Grid */}
                <div
                  className="overflow-x-auto my-2 border-2 border-black"
                >
                  <table
                    className="w-full text-xs text-center border-collapse border-2 border-black text-black bg-white"
                  >
                    <tbody>
                      <tr className="border-b-2 border-black">
                        <td className="p-1.5 text-left font-black border-2 border-black text-black w-[18%] bg-white">1. Punctuality</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black w-[7%] text-center text-xs bg-white">4</td>
                        <td className="p-1.5 text-left font-black border-2 border-black text-black w-[18%] bg-white">3. Neatness</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black w-[7%] text-center text-xs bg-white">3</td>
                        <td className="p-1.5 text-left font-black border-2 border-black text-black w-[18%] bg-white">5. Obedience</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black w-[7%] text-center text-xs bg-white">4</td>
                        <td className="p-1.5 text-left font-black border-2 border-black text-black w-[18%] bg-white">7. Attentive...</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black w-[7%] text-center text-xs bg-white">3</td>
                      </tr>
                      <tr>
                        <td className="p-1.5 text-left font-black border-2 border-black text-black bg-white">2. Attendance</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black text-center text-xs bg-white">5</td>
                        <td className="p-1.5 text-left font-black border-2 border-black text-black bg-white">4. Self Control</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black text-center text-xs bg-white">4</td>
                        <td className="p-1.5 text-left font-black border-2 border-black text-black bg-white">6. Politeness</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black text-center text-xs bg-white">5</td>
                        <td className="p-1.5 text-left font-black border-2 border-black text-black bg-white">8. Speaking</td>
                        <td className="result-number p-1.5 font-black border-2 border-black text-black text-center text-xs bg-white">4</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Comments & Account Details */}
                <div
                  className="border-2 border-black p-2 text-xs text-black font-semibold leading-relaxed bg-white"
                >
                  <strong className="text-black font-black">Form Teacher&apos;s Comment:</strong> {teacherComment}
                </div>
                <div
                  className="border-2 border-black border-t-0 p-2 text-xs text-black font-semibold leading-relaxed bg-white"
                >
                  <strong className="text-black font-black">Principal&apos;s Comment:</strong> {principalComment}
                </div>
                {accountDetails && (
                  <div
                    className="border-2 border-black border-t-0 p-2 text-xs text-black font-semibold leading-relaxed bg-white"
                  >
                    <strong className="text-black font-black">Account Details:</strong> {accountDetails}
                  </div>
                )}

                {/* 3rd Term Annual Cumulative Result for 1st Student */}
                {isThirdTerm && firstStudentAnnual && (
                  <div className="mt-5 pt-3 border-t-2 border-black">
                    <div
                      className="border-2 border-black rounded-sm p-4 bg-white space-y-3"
                    >
                      <div
                        className="w-full flex flex-col items-center justify-center text-center pb-3 border-b-2 border-black"
                      >
                        <h3
                          className="text-sm sm:text-base font-black tracking-wider text-center uppercase text-black"
                        >
                          TOTAL ANNUAL RESULT (CUMULATIVE 1ST, 2ND &amp; 3RD TERMS)
                        </h3>
                        <p className="text-xs text-center mt-1 text-black font-bold">
                          STUDENT: <strong className="text-black font-black">{firstStudent.name.toUpperCase()}</strong>{" "}
                          | CLASS: <strong className="text-black font-black">{(metadata.className || "").toUpperCase()}</strong>{" "}
                          | SESSION: <strong className="text-black font-black">{(metadata.academicYear || "").toUpperCase()}</strong>
                        </p>
                      </div>

                      <div className="overflow-x-auto border-2 border-black">
                        <table
                          className="w-full border-collapse border-2 border-black text-xs text-center text-black bg-white tabular-nums"
                        >
                          <thead>
                            <tr className="bg-slate-100 border-b-2 border-black text-xs uppercase tracking-wider text-black font-black">
                              <th className="p-2 text-center w-12 border-2 border-black font-black text-black bg-slate-100">S/N</th>
                              <th className="result-subject p-2 text-left border-2 border-black min-w-[200px] font-black text-black bg-slate-100">Subject</th>
                              <th className="p-2 text-center font-black border-2 border-black w-28 text-black bg-slate-100">Total Score (300)</th>
                              <th className="p-2 text-center font-black border-2 border-black w-24 text-black bg-slate-100">Average (100)</th>
                              <th className="p-2 text-center font-black border-2 border-black w-16 text-black bg-slate-100">Grade</th>
                              <th className="p-2 text-center font-black border-2 border-black w-24 text-black bg-slate-100">Remark</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs bg-white">
                            {firstStudentAnnual.annualSubjects.map((sub, sIdx) => (
                              <tr key={`annual-sub-${sub.subject}-${sIdx}`} className="border-b-2 border-black bg-white">
                                <td className="result-number p-2 text-center font-black text-black border-2 border-black w-12 bg-white">{sIdx + 1}</td>
                                <td className="result-subject p-2 text-left font-black text-black border-2 border-black min-w-[200px] bg-white">{sub.subject}</td>
                                <td className="result-number p-2 text-center font-black text-black border-2 border-black w-28 bg-white">{sub.totalScore300}</td>
                                <td className="result-number p-2 text-center font-black text-black border-2 border-black w-24 bg-white">{sub.average100.toFixed(1)}</td>
                                <td className="result-number p-2 text-center font-black border-2 border-black w-16 text-black bg-white">{sub.grade}</td>
                                <td className="p-2 text-center text-xs font-bold text-black border-2 border-black w-24 bg-white">{sub.remark}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="mt-3 rounded border-2 border-black overflow-hidden bg-white tabular-nums">
                        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x-2 divide-y-2 sm:divide-y-0 divide-black">
                          <div className="p-2.5 text-center flex flex-col items-center justify-center bg-white">
                            <span className="text-xs uppercase font-black text-black block mb-0.5">TOTAL</span>
                            <span className="result-number text-xl font-black text-black">{firstStudentAnnual.annualGrandTotal}</span>
                            <span className="text-xs text-black font-bold block">out of {firstStudentAnnual.annualSubjects.length * 300}</span>
                          </div>
                          <div className="p-2.5 text-center flex flex-col items-center justify-center bg-white">
                            <span className="text-xs uppercase font-black text-black block mb-0.5">AVERAGE</span>
                            <span className="result-number text-xl font-black text-black">{firstStudentAnnual.annualAverage.toFixed(1)}%</span>
                            <span className="text-xs text-black font-bold block">Cumulative 100%</span>
                          </div>
                          <div className="p-2.5 text-center flex flex-col items-center justify-center bg-white">
                            <span className="text-xs uppercase font-black text-black block mb-0.5">POSITION</span>
                            <span className="result-number text-xl font-black text-black">{getOrd(firstStudentAnnual.annualPosition).toUpperCase()}</span>
                            <span className="text-xs text-black font-bold block">Class Rank</span>
                          </div>
                          <div className="p-2.5 text-center flex flex-col items-center justify-center bg-white">
                            <span className="text-xs uppercase font-black text-black block mb-0.5">PROMOTION STATUS</span>
                            <span className="text-xs sm:text-sm font-black tracking-wide block uppercase text-black">{firstStudentAnnual.promotionStatus}</span>
                            <span className="text-xs text-black font-bold block">Decision Status</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-slate-400">
              No calculated student result available yet.
            </div>
          )}

          {/* Clear Per-Student Fee Explanation & Total */}
          <div className="rounded-xl bg-[#0B0F19] border border-white/[0.08] p-4 sm:p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="font-heading text-sm sm:text-base font-bold text-white">
                Subscription Fee Breakdown
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed tabular-nums">
                The site collects <strong className="text-white">₦{pricePerStudent.toLocaleString()}</strong> for each student processed. With <strong className="text-white">{studentCount}</strong> student{studentCount === 1 ? "" : "s"} calculated in this class, your total fee is <strong className="text-emerald-400">₦{totalAmountNaira.toLocaleString()}</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] border border-white/[0.08] rounded-xl bg-[#111827] tabular-nums">
              <div className="p-3 sm:p-4">
                <div className="text-[11px] font-medium text-slate-400">Fee Per Student</div>
                <div className="text-base sm:text-lg font-bold text-white mt-0.5">
                  ₦{pricePerStudent.toLocaleString()}
                </div>
              </div>
              <div className="p-3 sm:p-4">
                <div className="text-[11px] font-medium text-slate-400">Students Calculated</div>
                <div className="text-base sm:text-lg font-bold text-white mt-0.5">
                  {studentCount} student{studentCount === 1 ? "" : "s"}
                </div>
              </div>
              <div className="p-3 sm:p-4">
                <div className="text-[11px] font-medium text-slate-400">Total Amount</div>
                <div className="text-base sm:text-lg font-bold text-emerald-400 mt-0.5">
                  ₦{totalAmountNaira.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Footer with Direct Subscribe Now Paystack Button */}
        <div className="bg-[#111827] px-4 py-4 sm:px-6 border-t border-white/[0.08] space-y-3">
          {errorMessage && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-200 text-xs flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <span className="flex items-center justify-center sm:justify-start gap-1.5 text-slate-400 font-medium text-xs">
              <Lock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>Processed securely via Paystack</span>
            </span>

            {fallbackCheckoutUrl ? (
              <a
                href={fallbackCheckoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-emerald w-full sm:w-auto min-h-[44px] px-7 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer tabular-nums"
              >
                <span>Open Paystack Checkout — ₦{totalAmountNaira.toLocaleString()}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            ) : (
              <button
                type="button"
                onClick={handleSubscribeNow}
                disabled={isInitiatingPayment || studentCount <= 0}
                className="btn-primary-emerald w-full sm:w-auto min-h-[44px] px-7 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer tabular-nums"
              >
                {isInitiatingPayment ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Redirecting to Paystack...</span>
                  </>
                ) : (
                  <>
                    <span>Subscribe Now — ₦{totalAmountNaira.toLocaleString()}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
