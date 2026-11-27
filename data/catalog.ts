import rawClass8 from "@/data/class8.json";
import rawClass9 from "@/data/class9.json";
import rawClass10 from "@/data/class10.json";
import rawClass11 from "@/data/class11.json";
import rawClass12 from "@/data/class12.json";
import codingData from "@/data/coding.json";
import type { CatalogChapter, CatalogSubject, CatalogTopic, SubjectId } from "@/types";
import { hasLesson } from "@/lib/lessons";

/**
 * Series overrides for chapter topic titles.
 * Files in `src/data/series/c<N>-<subject>.json` shape: { "<part>-<no>": string[] }
 */
type ChapterTopicsMap = Record<string, string[]>;

const seriesModules = import.meta.glob<ChapterTopicsMap>("./series/*.json", {
  eager: true,
  import: "default",
});

const seriesOverrides: Record<string, ChapterTopicsMap> = {};
for (const [filePath, content] of Object.entries(seriesModules)) {
  const match = filePath.match(/\/([^/]+)\.json$/);
  if (match && content) {
    seriesOverrides[match[1]] = content;
  }
}

export const CLASSES: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function isClassAvailable(n: number): boolean {
  return n >= 8 && n <= 12;
}

interface RawTopicChapter {
  no: number;
  part: number;
  title: string;
  topics: string[];
}

interface RawDataShape {
  class: number;
  books: Record<string, string>;
  subjects: Record<string, RawTopicChapter[]>;
}

const CLASS_RAW_MAP: Record<number, RawDataShape> = {
  8: rawClass8 as unknown as RawDataShape,
  9: rawClass9 as unknown as RawDataShape,
  10: rawClass10 as unknown as RawDataShape,
  11: rawClass11 as unknown as RawDataShape,
  12: rawClass12 as unknown as RawDataShape,
};

function getRawForClass(classNo: number): RawDataShape | null {
  return CLASS_RAW_MAP[classNo] || null;
}

const SUBJECT_LABELS: Record<SubjectId, string> = {
  science: "Science",
  maths: "Maths",
  social_science: "Social Science",
  english: "English",
  hindi: "Hindi",
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
  accountancy: "Accountancy",
  business_studies: "Business Studies",
  economics: "Economics",
  history: "History",
  political_science: "Political Science",
  coding: "Coding",
};

export function subjectLabel(id: SubjectId): string {
  return SUBJECT_LABELS[id] || id;
}

const SUBJECT_ORDER_8_10: SubjectId[] = [
  "science",
  "maths",
  "social_science",
  "english",
  "hindi",
];

const SUBJECT_ORDER_11_12: SubjectId[] = [
  "physics",
  "chemistry",
  "maths",
  "biology",
  "accountancy",
  "business_studies",
  "economics",
  "history",
  "political_science",
];

interface RawCodingLevel {
  level: number;
  name: string;
  title: string;
  topics: string[];
}

interface RawCodingLanguage {
  id: string;
  label: string;
  levels: RawCodingLevel[];
}

interface RawCodingData {
  book: string;
  languages: RawCodingLanguage[];
}

const typedCodingData = codingData as unknown as RawCodingData;

function buildCodingSubject(): CatalogSubject {
  const chapters: CatalogChapter[] = [];

  typedCodingData.languages.forEach((lang, langIdx) => {
    const langNo = langIdx + 1; // 1..10
    lang.levels.forEach((lvl) => {
      const chapterKey = `coding-${lang.id}-${lvl.level}`;
      const topics: CatalogTopic[] = lvl.topics.map((tTitle, tIdx) => {
        const topicKey = `${chapterKey}-t${tIdx + 1}`;
        return {
          key: topicKey,
          title: tTitle,
          hasLesson: hasLesson(topicKey),
        };
      });

      chapters.push({
        key: chapterKey,
        no: langNo,
        part: lvl.level,
        title: lvl.title,
        topics,
      });
    });
  });

  return {
    id: "coding",
    label: "Coding",
    book: typedCodingData.book || "Pathshala Coding Track",
    chapters,
  };
}

export function getSubjects(classNo: number): CatalogSubject[] {
  if (!isClassAvailable(classNo)) return [];
  const raw = getRawForClass(classNo);
  if (!raw || !raw.subjects) return [];

  const subOrder = classNo >= 11 ? SUBJECT_ORDER_11_12 : SUBJECT_ORDER_8_10;

  const result: CatalogSubject[] = [];

  for (const subId of subOrder) {
    const rawChapters = raw.subjects[subId];
    if (!rawChapters || rawChapters.length === 0) {
      continue;
    }

    // Sort chapters by part then no
    const sortedChapters = [...rawChapters].sort((a, b) => {
      if (a.part !== b.part) return a.part - b.part;
      return a.no - b.no;
    });

    const chapters: CatalogChapter[] = sortedChapters.map((ch) => {
      // Class 8 keeps existing keys with no prefix: e.g. science-1-4
      // Classes 9-12 use prefix: c<N>-<subject>-<part>-<no>
      const chapterKey =
        classNo === 8
          ? `${subId}-${ch.part}-${ch.no}`
          : `c${classNo}-${subId}-${ch.part}-${ch.no}`;

      const overrideList =
        seriesOverrides[`c${classNo}-${subId}`]?.[`${ch.part}-${ch.no}`];
      const rawTopicsList = overrideList || ch.topics || [];

      const topics: CatalogTopic[] = rawTopicsList.map((tTitle, idx) => {
        const topicKey = `${chapterKey}-t${idx + 1}`;
        return {
          key: topicKey,
          title: tTitle,
          hasLesson: hasLesson(topicKey),
        };
      });

      return {
        key: chapterKey,
        no: ch.no,
        part: ch.part,
        title: ch.title,
        topics,
      };
    });

    result.push({
      id: subId,
      label: subjectLabel(subId),
      book: raw.books?.[subId] || "",
      chapters,
    });
  }

  // Coding subject is available across all classes (8..12)
  result.push(buildCodingSubject());

  return result;
}

/**
 * @deprecated Legacy Class 8 subjects array. Use `getSubjects(classNo)` instead.
 * Kept for export stability.
 */
export const SUBJECTS: CatalogSubject[] = getSubjects(8);

export function chapterProgress(chapter: CatalogChapter): { total: number; ready: number } {
  const total = chapter.topics ? chapter.topics.length : 0;
  const ready = chapter.topics
    ? chapter.topics.filter((t) => Boolean(t.hasLesson)).length
    : 0;
  return { total, ready };
}

export function findChapter(
  chapterKey: string,
  preferredClassNo?: number
): {
  classNo?: number;
  subject: CatalogSubject;
  chapter: CatalogChapter;
} | null {
  const classesToSearch =
    preferredClassNo && isClassAvailable(preferredClassNo)
      ? [preferredClassNo, ...CLASSES.filter((c) => c !== preferredClassNo)]
      : CLASSES;

  for (const c of classesToSearch) {
    if (!isClassAvailable(c)) continue;
    const subjects = getSubjects(c);
    for (const subject of subjects) {
      for (const chapter of subject.chapters) {
        if (chapter.key === chapterKey) {
          return { classNo: c, subject, chapter };
        }
      }
    }
  }
  return null;
}

export function findTopic(
  topicKey: string,
  preferredClassNo?: number
): {
  classNo: number;
  subject: CatalogSubject;
  chapter: CatalogChapter;
  topic: CatalogTopic;
} | null {
  const classesToSearch =
    preferredClassNo && isClassAvailable(preferredClassNo)
      ? [preferredClassNo, ...CLASSES.filter((c) => c !== preferredClassNo)]
      : CLASSES;

  for (const c of classesToSearch) {
    if (!isClassAvailable(c)) continue;
    const subjects = getSubjects(c);
    for (const subject of subjects) {
      for (const chapter of subject.chapters) {
        for (const topic of chapter.topics) {
          if (topic.key === topicKey) {
            return { classNo: c, subject, chapter, topic };
          }
        }
      }
    }
  }
  return null;
}
