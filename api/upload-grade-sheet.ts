import type { IncomingMessage, ServerResponse } from "http";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

export const config = {
  maxDuration: 60,
};

interface VercelRequest extends IncomingMessage {
  body?: any;
  query?: Record<string, string | string[]>;
  method?: string;
}

interface VercelResponse extends ServerResponse {
  status: (statusCode: number) => VercelResponse;
  json: (data: any) => VercelResponse;
  send: (data: any) => VercelResponse;
}

interface ExtractedSubjectScore {
  subject: string;
  test: number;
  exam: number;
}

interface ExtractedStudentRow {
  id?: string;
  rollNumber?: string;
  name: string;
  gender?: string;
  subjectScores: ExtractedSubjectScore[];
  scores?: Record<string, { test: number; exam: number }>;
}

interface BroadsheetPanel {
  className?: string;
  term?: string;
  academicYear?: string;
  subjects: string[];
  students: ExtractedStudentRow[];
}

function getServerGeminiKey(): string {
  const raw =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.API_KEY ||
    "";
  return String(raw).replace(/[^\x21-\x7E]/g, "").replace(/^["']+|["']+$/g, "");
}

async function readJsonBody(req: VercelRequest): Promise<any> {
  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) {
      return JSON.parse(req.body.toString("utf-8") || "{}");
    }
    if (typeof req.body === "string") {
      return JSON.parse(req.body || "{}");
    }
    if (typeof req.body === "object") {
      return req.body;
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf-8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function cleanSubjectLabel(raw: string): string {
  let s = String(raw || "").trim().replace(/\s+/g, " ");
  if (!s) return "General Assessment";
  const lower = s.toLowerCase();
  if (lower === "math" || lower === "maths") return "Mathematics";
  if (lower === "eng" || lower === "english") return "English Language";
  if (lower === "agric" || lower === "agric science" || lower === "agric. sci" || lower === "agricultural sci") {
    return "Agricultural Science";
  }
  if (lower === "ict" || lower === "computer" || lower === "comp") return "ICT";
  if (lower === "civic") return "Civic Education";
  return s;
}

function sanitizeScoreNum(val: any, maxVal: number): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(maxVal, Math.round(n * 100) / 100);
}

function parseTextTabularScores(rawInput: string): BroadsheetPanel | null {
  const text = String(rawInput || "").trim();
  if (!text) return null;

  // Direct JSON paste
  if (text.startsWith("{") || text.startsWith("[") || text.startsWith("```")) {
    try {
      const cleaned = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();
      const parsed = JSON.parse(cleaned);
      const students = Array.isArray(parsed) ? parsed : parsed?.students || parsed?.records || [];
      if (Array.isArray(students) && students.length > 0) {
        return {
          className: parsed?.className || "Class Broadsheet",
          term: parsed?.term || "1st Term",
          academicYear: parsed?.academicYear || "2025/2026",
          subjects: Array.isArray(parsed?.subjects) ? parsed.subjects : [],
          students,
        };
      }
    } catch {}
  }

  // Pipe / line-by-line parser: e.g. "1. CHUKWUEMEKA OBI | Math: 30/50 | English: 28/45"
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const students: ExtractedStudentRow[] = [];
  const subjSet = new Set<string>();

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (!line.includes("|") && !line.includes(":")) continue;
    const parts = line.split("|").map((p) => p.trim()).filter(Boolean);
    if (parts.length < 2) continue;

    const rawName = parts[0].replace(/^\d+[.)\s-]+/, "").trim();
    if (!rawName || /^(s\/?n|name|student)/i.test(rawName)) continue;

    const subjectScores: ExtractedSubjectScore[] = [];
    for (let j = 1; j < parts.length; j++) {
      const seg = parts[j];
      const colonIdx = seg.indexOf(":");
      if (colonIdx === -1) continue;
      const subj = cleanSubjectLabel(seg.slice(0, colonIdx));
      const valStr = seg.slice(colonIdx + 1).trim();
      const slashMatch = valStr.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
      if (slashMatch) {
        subjSet.add(subj);
        subjectScores.push({
          subject: subj,
          test: sanitizeScoreNum(slashMatch[1], 40),
          exam: sanitizeScoreNum(slashMatch[2], 60),
        });
      }
    }

    if (subjectScores.length > 0) {
      students.push({
        rollNumber: String(students.length + 1),
        name: rawName.toUpperCase(),
        subjectScores,
      });
    }
  }

  if (students.length === 0) return null;
  return {
    className: "Class Broadsheet",
    term: "1st Term",
    academicYear: "2025/2026",
    subjects: Array.from(subjSet),
    students,
  };
}

function mergePanels(panels: BroadsheetPanel[]): BroadsheetPanel {
  if (panels.length === 0) return { subjects: [], students: [] };
  if (panels.length === 1) return panels[0];

  const subjectList: string[] = [];
  const seenSubjects = new Set<string>();
  const studentMap = new Map<string, ExtractedStudentRow>();
  const orderedStudents: ExtractedStudentRow[] = [];

  for (const panel of panels) {
    (panel.subjects || []).forEach((rawSub) => {
      const sub = cleanSubjectLabel(rawSub);
      const key = sub.toLowerCase();
      if (!seenSubjects.has(key)) {
        seenSubjects.add(key);
        subjectList.push(sub);
      }
    });

    (panel.students || []).forEach((st, idx) => {
      const cleanName = String(st.name || `Student ${idx + 1}`).replace(/^\d+[.)\s-]+/, "").trim().toUpperCase();
      const key = st.rollNumber ? `roll_${String(st.rollNumber).trim()}` : cleanName.toLowerCase();

      let target = studentMap.get(key) || orderedStudents.find((s) => s.name.toLowerCase() === cleanName.toLowerCase());
      if (!target) {
        target = {
          rollNumber: st.rollNumber ? String(st.rollNumber).trim() : String(orderedStudents.length + 1),
          name: cleanName,
          gender: st.gender || "Unspecified",
          subjectScores: [],
        };
        studentMap.set(key, target);
        orderedStudents.push(target);
      }

      if (Array.isArray(st.subjectScores)) {
        st.subjectScores.forEach((sc) => {
          const sub = cleanSubjectLabel(sc.subject);
          const subKey = sub.toLowerCase();
          if (!seenSubjects.has(subKey)) {
            seenSubjects.add(subKey);
            subjectList.push(sub);
          }
          const existing = target!.subjectScores.find((e) => e.subject.toLowerCase() === subKey);
          const test = sanitizeScoreNum(sc.test, 40);
          const exam = sanitizeScoreNum(sc.exam, 60);
          if (!existing) {
            target!.subjectScores.push({ subject: sub, test, exam });
          } else if (existing.test === 0 && existing.exam === 0 && (test > 0 || exam > 0)) {
            existing.test = test;
            existing.exam = exam;
          }
        });
      }
    });
  }

  return {
    className: panels[0]?.className || "Class Broadsheet",
    term: panels[0]?.term || "1st Term",
    academicYear: panels[0]?.academicYear || "2025/2026",
    subjects: subjectList,
    students: orderedStudents,
  };
}

function sanitizeRoster(panel: BroadsheetPanel) {
  const subjSet = new Set<string>();
  (panel.subjects || []).forEach((s) => {
    if (s && typeof s === "string" && s.trim()) subjSet.add(cleanSubjectLabel(s));
  });

  const students = (panel.students || [])
    .filter((st) => st && String(st.name || "").trim().length > 0)
    .map((st, idx) => {
      const cleanName = String(st.name).replace(/^\d+[.)\s-]+/, "").trim().toUpperCase();
      const subjectScores: ExtractedSubjectScore[] = Array.isArray(st.subjectScores)
        ? st.subjectScores
            .filter((sc) => sc && sc.subject)
            .map((sc) => {
              const sub = cleanSubjectLabel(sc.subject);
              subjSet.add(sub);
              return {
                subject: sub,
                test: sanitizeScoreNum(sc.test, 40),
                exam: sanitizeScoreNum(sc.exam, 60),
              };
            })
        : [];
      return {
        id: st.id || `stu_${idx + 1}`,
        rollNumber: st.rollNumber ? String(st.rollNumber).trim() : String(idx + 1),
        name: cleanName,
        gender: st.gender || "Unspecified",
        subjectScores,
      };
    });

  return {
    className: panel.className || "Class Broadsheet",
    term: panel.term || "1st Term",
    academicYear: panel.academicYear || "2025/2026",
    subjects: subjSet.size > 0 ? Array.from(subjSet) : ["General Assessment"],
    students,
  };
}

const SYSTEM_INSTRUCTION = `You are a meticulous academic data entry clerk for school broadsheets and score ledgers.
CRITICAL EXTRACTION RULES:
1. COMPLETE ROSTER: Extract EVERY student row from row 1 down to the very last row without truncating.
2. NAMES IN UPPERCASE: Transcribe every student name cleanly in ALL CAPITAL LETTERS, stripping leading serial numbers (like "1.", "02.").
3. NUMERIC PRECISION: Extract exact Test marks (typically 0-40) and Exam marks (typically 0-60) for every subject column.
   - For slash cells like "36 / 54", test=36 and exam=54.
   - Only output 0 if a cell is empty paper, dashed ("-"), or marked "A"/"ABS".
   - If only a Total is shown, put 0 for test and the mark for exam (or keep exact test/exam if both exist).
4. ALL SUBJECTS: List every subject column in "subjects" and include an entry for every subject in each student's "subjectScores".
5. PURE JSON ONLY: Output strictly valid JSON matching the schema.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    className: { type: Type.STRING },
    term: { type: Type.STRING },
    academicYear: { type: Type.STRING },
    subjects: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    students: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          rollNumber: { type: Type.STRING },
          name: { type: Type.STRING },
          gender: { type: Type.STRING },
          subjectScores: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subject: { type: Type.STRING },
                test: { type: Type.NUMBER },
                exam: { type: Type.NUMBER },
              },
              required: ["subject", "test", "exam"],
            },
          },
        },
        required: ["name", "subjectScores"],
      },
    },
  },
  required: ["students"],
};

function safeParsePanelJson(rawText: string): BroadsheetPanel {
  if (!rawText || typeof rawText !== "string") {
    return { subjects: [], students: [] };
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: any = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        parsed = JSON.parse(cleaned.slice(start, end + 1));
      } catch {}
    }
  }

  if (!parsed) {
    const tabular = parseTextTabularScores(rawText);
    if (tabular && tabular.students.length > 0) {
      return tabular;
    }
    return { subjects: [], students: [] };
  }

  if (Array.isArray(parsed)) {
    return { subjects: [], students: parsed };
  }

  const students =
    (Array.isArray(parsed.students) && parsed.students) ||
    (Array.isArray(parsed.records) && parsed.records) ||
    (Array.isArray(parsed.studentList) && parsed.studentList) ||
    (Array.isArray(parsed.data?.students) && parsed.data.students) ||
    [];

  const subjects =
    (Array.isArray(parsed.subjects) && parsed.subjects) ||
    (Array.isArray(parsed.data?.subjects) && parsed.data.subjects) ||
    [];

  return {
    className: parsed.className || parsed.class_name,
    term: parsed.term,
    academicYear: parsed.academicYear || parsed.academic_year || parsed.session,
    subjects,
    students,
  };
}

function callWithTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Extraction timed out after ${Math.round(ms / 1000)}s`)), ms)
    ),
  ]);
}

async function runGeminiExtraction(ai: GoogleGenAI, parts: any[]): Promise<string> {
  const candidates: Array<{ model: string; timeoutMs: number; config: Record<string, any> }> = [
    {
      model: "gemini-3.5-flash-lite",
      timeoutMs: 32000,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        maxOutputTokens: 32768,
      },
    },
    {
      model: "gemini-4-hydrogen",
      timeoutMs: 22000,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        maxOutputTokens: 32768,
      },
    },
  ];

  let lastErr: any = null;
  for (let i = 0; i < candidates.length; i++) {
    const { model, timeoutMs, config: modelConfig } = candidates[i];
    try {
      if (i > 0) await new Promise((r) => setTimeout(r, 200));
      const resp = await callWithTimeout(
        ai.models.generateContent({
          model,
          contents: { parts },
          config: modelConfig,
        }),
        timeoutMs
      );
      const text = resp.text?.trim();
      if (text) return text;
    } catch (err: any) {
      lastErr = err;
      console.warn(`[Vercel upload-grade-sheet] Model ${model} notice:`, err?.message || err);
    }
  }

  throw lastErr || new Error("No response received from Gemini API.");
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,POST");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed. Use POST." });
  }

  try {
    const body = await readJsonBody(req);
    const {
      imageBase64,
      images,
      mimeType = "image/jpeg",
      textData,
      text,
      className: reqClassName,
      term: reqTerm,
      academicYear: reqAcademicYear,
      expectedStudentCount,
      expectedSubjects,
    } = body || {};

    const rawTextContent = String(textData || text || "").trim();
    const imageList: string[] = [];
    if (Array.isArray(images) && images.length > 0) {
      imageList.push(...images.filter((v) => typeof v === "string" && v.trim().length > 0));
    } else if (typeof imageBase64 === "string" && imageBase64.trim().length > 0) {
      imageList.push(imageBase64);
    }

    if (imageList.length === 0 && !rawTextContent) {
      return res.status(400).json({
        success: false,
        error: "Either score sheet image(s) or text content must be provided.",
      });
    }

    if (imageList.length === 0 && rawTextContent) {
      const offline = parseTextTabularScores(rawTextContent);
      if (offline && offline.students && offline.students.length > 0) {
        const sanitized = sanitizeRoster(offline);
        return res.status(200).json({
          success: true,
          ...sanitized,
          data: sanitized,
          engine: "deterministic-offline-fast",
          totalStudents: sanitized.students.length,
        });
      }
    }

    const apiKey = getServerGeminiKey();
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        error:
          "GEMINI_API_KEY is missing in your Vercel Environment Variables. Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables and trigger a fresh Redeploy.",
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    let detectedClassName = reqClassName || "Class Broadsheet";
    let detectedTerm = reqTerm || "1st Term";
    let detectedAcademicYear = reqAcademicYear || "2025/2026";
    let detectedSubjects: string[] = [];
    let allStudents: ExtractedStudentRow[] = [];

    const toInlinePart = (img: string) => {
      let resolvedMime = mimeType || "image/jpeg";
      const m = img.match(/^data:([^;]+);base64,/);
      if (m) resolvedMime = m[1];
      return {
        inlineData: {
          mimeType: resolvedMime,
          data: img.replace(/^data:[^;]+;base64,/, ""),
        },
      };
    };

    const reqStartedAt = Date.now();
    const expectedCountNum = Number(expectedStudentCount) || 0;
    const expectedSubjList = Array.isArray(expectedSubjects)
      ? expectedSubjects.filter((s: any) => typeof s === "string" && s.trim().length > 0)
      : [];
    const orderedSubjectPromptList = expectedSubjList
      .map((s: string, idx: number) => `${idx + 1}. ${s}`)
      .join(", ");
    const teacherSheetHint =
      expectedCountNum > 0 || expectedSubjList.length > 0
        ? `
TEACHER FORM INPUTS:
- Class: ${reqClassName || "Class Broadsheet"}
${expectedCountNum > 0 ? `- Total Students Expected: ${expectedCountNum}\n` : ""}${expectedSubjList.length > 0 ? `- Exact Chosen Subjects (${expectedSubjList.length} subjects, in exact order): ${orderedSubjectPromptList}\n` : ""}
MANDATORY SELF-CHECK BEFORE OUTPUTTING:
Before returning your final JSON, audit your extracted data against the teacher's form inputs:
1. Student Count Check: Count the objects in your "students" array.${expectedCountNum > 0 ? ` Does it equal ${expectedCountNum} (the number of students the user entered)?` : ""} If fewer, re-examine the bottom or middle of the image(s) for skipped rows and add them.
2. Subject Completeness Check: Verify that EVERY student object contains keys in "subjectScores" for ALL ${expectedSubjList.length > 0 ? `${expectedSubjList.length} selected subjects (${orderedSubjectPromptList}) in exact order` : "subjects on the sheet matching the exact count and order"}. Map abbreviated column headings on the photo accurately to these exact subject names in order.
3. Zero-Truncation Guarantee: Confirm you did not stop early after the first few subjects or students.`
        : "";

    if (imageList.length > 1) {
      const panels: BroadsheetPanel[] = [];
      let lastPanelErr: any = null;

      for (let i = 0; i < imageList.length; i++) {
        const isFirst = i === 0;
        let promptText = "";
        if (isFirst) {
          promptText =
            `Section 1 (leftmost section) of the class broadsheet.${teacherSheetHint ? ` ${teacherSheetHint}` : ""} Extract ALL student rows from row 1 down to the last row with rollNumber, FULL CAPITALIZED NAME, all visible subjects left-to-right, Test (0-40) and Exam (0-60) marks, plus className, term, academicYear. Output pure JSON.`;
        } else {
          const knownStudents = panels[0]?.students || [];
          const rosterRef = knownStudents
            .map((s, idx) => `Row ${idx + 1}: ${s.name || `Student ${idx + 1}`}`)
            .join("\n");
          promptText = `Continuation Section #${i + 1} of ${imageList.length} (to the right of Section 1).${teacherSheetHint ? ` ${teacherSheetHint}` : ""}
Section 1 roster reference (${knownStudents.length} students):
${rosterRef || "Rows 1 to N"}

Extract ALL rows from Row 1 down to the very last row, keeping exact alignment with the roster reference (and continuing if more rows appear below). Extract all continuation subjects left-to-right with Test (0-40) and Exam (0-60) marks. Output pure JSON.`;
        }

        try {
          const raw = await runGeminiExtraction(ai, [toInlinePart(imageList[i]), { text: promptText }]);
          const parsed = safeParsePanelJson(raw);
          if (parsed.students && parsed.students.length > 0) {
            panels.push(parsed);
          }
        } catch (err: any) {
          lastPanelErr = err;
          console.warn(`[Vercel upload-grade-sheet] Panel ${i + 1} error:`, err?.message || err);
        }
      }

      if (panels.length > 0) {
        const stitched = mergePanels(panels);
        allStudents = stitched.students || [];
        detectedSubjects = stitched.subjects || [];
        detectedClassName = stitched.className || detectedClassName;
        detectedTerm = stitched.term || detectedTerm;
        detectedAcademicYear = stitched.academicYear || detectedAcademicYear;
      } else if (lastPanelErr) {
        throw lastPanelErr;
      }
    } else {
      const parts: any[] = [];
      if (imageList.length === 1) {
        parts.push(toInlinePart(imageList[0]));
      }
      parts.push({
        text: rawTextContent
          ? `Extract EVERY student and their subject test/exam scores from this record:${teacherSheetHint ? `\n${teacherSheetHint}` : ""}\n\n${rawTextContent}`
          : `Extract EVERY student row from Row 1 to the very last row on this sheet with exact UPPERCASE names, all subject columns, and exact Test (0-40) and Exam (0-60) marks.${teacherSheetHint ? `\n${teacherSheetHint}` : ""}`,
      });

      const raw = await runGeminiExtraction(ai, parts);
      const parsed = safeParsePanelJson(raw);
      detectedClassName = parsed.className || detectedClassName;
      detectedTerm = parsed.term || detectedTerm;
      detectedAcademicYear = parsed.academicYear || detectedAcademicYear;
      detectedSubjects = parsed.subjects || [];
      allStudents = parsed.students || [];

      if (
        imageList.length === 1 &&
        !rawTextContent &&
        expectedCountNum > 0 &&
        allStudents.length < expectedCountNum &&
        Date.now() - reqStartedAt < 25000
      ) {
        try {
          const recoveryRaw = await runGeminiExtraction(ai, [
            toInlinePart(imageList[0]),
            {
              text: `AUDIT RECOVERY CHECK:
You extracted ${allStudents.length} students, fewer than the ${expectedCountNum} students the teacher entered.
Re-examine the bottom, middle, and edges of the sheet image carefully to recover any skipped student rows so ALL ${expectedCountNum} students are included.${teacherSheetHint}`,
            },
          ]);
          const recoveredParsed = safeParsePanelJson(recoveryRaw);
          if (
            Array.isArray(recoveredParsed.students) &&
            recoveredParsed.students.length > allStudents.length
          ) {
            allStudents = recoveredParsed.students;
            if (Array.isArray(recoveredParsed.subjects) && recoveredParsed.subjects.length > 0) {
              detectedSubjects = recoveredParsed.subjects;
            }
          }
        } catch (auditErr: any) {
          console.warn("[Vercel upload-grade-sheet] Count audit notice:", auditErr?.message || auditErr);
        }
      }
    }

    if (allStudents.length === 0 && rawTextContent) {
      const offline = parseTextTabularScores(rawTextContent);
      if (offline && offline.students.length > 0) {
        allStudents = offline.students;
        if (detectedSubjects.length === 0) detectedSubjects = offline.subjects;
      }
    }

    if (allStudents.length === 0) {
      return res.status(422).json({
        success: false,
        error:
          "Could not detect any student score rows on the sheet. Please ensure student names and scores are clearly visible, or try pasting tabular scores in the 'Paste Text' tab.",
      });
    }

    const sanitizedRoster = sanitizeRoster({
      className: detectedClassName,
      term: detectedTerm,
      academicYear: detectedAcademicYear,
      subjects: detectedSubjects,
      students: allStudents,
    });

    // Enforce teacher's selected subjects completeness & exact order
    const finalResult =
      expectedSubjList.length > 0
        ? {
            ...sanitizedRoster,
            subjects: expectedSubjList,
            students: sanitizedRoster.students.map((st: any) => {
              const extractedScores = Array.isArray(st.subjectScores) ? st.subjectScores : [];
              const posMatched = extractedScores.length === expectedSubjList.length;
              const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
              const orderedScores = expectedSubjList.map((target: string, idx: number) => {
                const tNorm = norm(target);
                const tClean = norm(cleanSubjectLabel(target));
                const match =
                  extractedScores.find((sc: any) => {
                    const cNorm = norm(sc?.subject || "");
                    const cClean = norm(cleanSubjectLabel(sc?.subject || ""));
                    return (
                      cNorm === tNorm ||
                      (tClean && cClean && cClean === tClean) ||
                      (tNorm.length >= 4 && cNorm.includes(tNorm)) ||
                      (cNorm.length >= 4 && tNorm.includes(cNorm))
                    );
                  }) || (posMatched ? extractedScores[idx] : null);
                return {
                  subject: target,
                  test: Number(match?.test) || 0,
                  exam: Number(match?.exam) || 0,
                };
              });
              return {
                ...st,
                subjectScores: orderedScores,
              };
            }),
          }
        : sanitizedRoster;

    return res.status(200).json({
      success: true,
      ...finalResult,
      data: finalResult,
      engine: "vercel-gemini-extractor",
      totalStudents: finalResult.students.length,
    });
  } catch (error: any) {
    console.error("[Vercel upload-grade-sheet] Error:", error);
    const rawMsg = String(error?.message || "Failed to extract score data using Gemini API.");
    let friendlyMsg = rawMsg;

    if (
      rawMsg.includes("API_KEY_INVALID") ||
      rawMsg.includes("API key not valid") ||
      rawMsg.includes("INVALID_ARGUMENT")
    ) {
      friendlyMsg =
        "Your Gemini API key appears invalid or restricted. Please verify GEMINI_API_KEY in Vercel Environment Variables and trigger a fresh Redeploy.";
    } else if (
      rawMsg.includes("503") ||
      rawMsg.includes("429") ||
      rawMsg.includes("RESOURCE_EXHAUSTED") ||
      rawMsg.includes("UNAVAILABLE") ||
      rawMsg.includes("timed out")
    ) {
      friendlyMsg =
        "The Gemini API is momentarily busy or timed out. Please tap 'Process Score Sheets' again to retry.";
    }

    const status = error?.status === 429 || error?.status === 503 ? error.status : 500;
    return res.status(status).json({
      success: false,
      error: friendlyMsg,
    });
  }
}
