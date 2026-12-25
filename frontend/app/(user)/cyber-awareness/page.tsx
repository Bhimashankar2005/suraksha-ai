"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  BookOpen,
  Award,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Search,
  Lock,
  ChevronRight,
  Trophy,
  Sparkles,
  Users,
  Clock,
  HeartHandshake,
  UserCheck,
  RefreshCw,
  X,
  Check,
} from "lucide-react";
import {
  fetchCourses,
  fetchCourseDetail,
  completeCourseLesson,
  submitCourseQuiz,
  fetchLearningProgress,
  CourseListItem,
  CourseDetail,
  LearningStatsResponse,
  QuizSubmissionResponse,
} from "@/lib/api";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Dialog,
  useToast,
  EmptyState,
} from "@/components/ui";

const AUDIENCE_FILTERS = [
  { value: "ALL", label: "All Curricula" },
  { value: "GENERAL", label: "General Citizens" },
  { value: "SENIORS", label: "Senior Citizens" },
  { value: "WOMEN", label: "Women & Students" },
  { value: "STUDENTS", label: "Youth & Fintech" },
];

export default function CyberAwarenessPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAudience, setSelectedAudience] = useState<string>("ALL");
  const [stats, setStats] = useState<LearningStatsResponse | null>(null);

  // Active course study modal
  const [activeCourse, setActiveCourse] = useState<CourseDetail | null>(null);
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [loadingCourse, setLoadingCourse] = useState(false);
  const [completingLesson, setCompletingLesson] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizSubmissionResponse | null>(null);

  useEffect(() => {
    loadCatalog();
    loadProgress();
  }, [selectedAudience]);

  const loadCatalog = async () => {
    try {
      setLoading(true);
      const data = await fetchCourses(selectedAudience === "ALL" ? undefined : selectedAudience);
      setCourses(data);
    } catch {
      // Guest
    } finally {
      setLoading(false);
    }
  };

  const loadProgress = async () => {
    try {
      const data = await fetchLearningProgress();
      setStats(data);
    } catch {
      // Guest
    }
  };

  const handleOpenCourse = async (slug: string) => {
    try {
      setLoadingCourse(true);
      setQuizResult(null);
      setQuizAnswers({});
      setActiveLessonIdx(0);
      const detail = await fetchCourseDetail(slug);
      setActiveCourse(detail);
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to load course details.");
    } finally {
      setLoadingCourse(false);
    }
  };

  const handleCompleteCurrentLesson = async () => {
    if (!activeCourse || !activeCourse.lessons[activeLessonIdx]) return;
    const lesson = activeCourse.lessons[activeLessonIdx];

    setCompletingLesson(true);
    try {
      await completeCourseLesson(lesson.id);
      const updated = await fetchCourseDetail(activeCourse.slug);
      setActiveCourse(updated);
      loadCatalog();
      loadProgress();
      toastSuccess("Lesson marked as complete! XP credited.");
      if (activeLessonIdx + 1 < updated.lessons.length) {
        setActiveLessonIdx(activeLessonIdx + 1);
      }
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to update lesson completion.");
    } finally {
      setCompletingLesson(false);
    }
  };

  const handleOptionSelect = (questionId: number, optionIdx: number) => {
    setQuizAnswers({
      ...quizAnswers,
      [String(questionId)]: optionIdx,
    });
  };

  const handleSubmitQuiz = async () => {
    if (!activeCourse?.quiz) return;

    setQuizSubmitting(true);
    try {
      const res = await submitCourseQuiz(activeCourse.quiz.id, quizAnswers);
      setQuizResult(res);
      loadProgress();
      loadCatalog();
      if (res.passed) {
        toastSuccess(`Congratulations! You passed with ${res.score}% score.`);
      } else {
        toastError(`Score: ${res.score}%. Review the materials and retry.`);
      }
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to submit quiz.");
    } finally {
      setQuizSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="LEARNING"
        categoryIcon={<GraduationCap className="w-3.5 h-3.5 text-emerald-400" />}
        title="Cyber Defense Academy"
        description="Master citizen cybersecurity defenses through interactive bite-sized learning, scenario quizzes, and earned threat defense certifications."
        breadcrumbs={[
          { label: "Learning" },
          { label: "Cyber Academy" },
        ]}
      />

      {/* Gamified Learning Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
        <Card className="p-4 sm:p-5 text-center">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Enrolled
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {stats?.courses_enrolled ?? 0}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Active Courses</div>
        </Card>

        <Card className="p-4 sm:p-5 text-center">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Completed
          </div>
          <div className="text-2xl font-bold text-emerald-500 mt-1">
            {stats?.courses_completed ?? 0}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Certificates Earned</div>
        </Card>

        <Card className="p-4 sm:p-5 text-center">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Lessons Read
          </div>
          <div className="text-2xl font-bold text-blue-500 mt-1">
            {stats?.lessons_completed ?? 0}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Bite-Sized Guides</div>
        </Card>

        <Card className="p-4 sm:p-5 text-center">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Quizzes Passed
          </div>
          <div className="text-2xl font-bold text-amber-500 mt-1">
            {stats?.quizzes_passed ?? 0}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Verified Assessments</div>
        </Card>

        <Card className="p-4 sm:p-5 text-center col-span-2 sm:col-span-4 lg:col-span-1">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Badges Unlocked
          </div>
          <div className="text-2xl font-bold text-purple-500 mt-1">
            {stats?.badges?.length ?? 0}
          </div>
          <div className="text-[10px] text-purple-400 mt-0.5">Defense Badges</div>
        </Card>
      </div>

      {/* Badges Shelf */}
      {stats && stats.badges && stats.badges.length > 0 && (
        <Card className="p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Your Earned Defense Badges:</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {stats.badges.map((b, i) => (
              <div
                key={i}
                className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center gap-2 shadow-sm"
              >
                <Award className="w-4 h-4 text-purple-500" />
                <span>{b.title}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Course Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        {AUDIENCE_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setSelectedAudience(f.value)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedAudience === f.value
                ? "bg-emerald-500 text-white shadow-sm"
                : "bg-slate-100 dark:bg-[#151F30] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Courses Catalog Grid */}
      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-8 h-8 text-slate-400" />}
          title="No Courses Found"
          description="There are currently no training modules matching the selected target curriculum."
          action={
            <Button variant="outline" size="sm" onClick={() => setSelectedAudience("ALL")}>
              View All Curricula
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="p-6 flex flex-col justify-between space-y-5 hover:border-emerald-500/50 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="default" size="sm">
                    {course.target_audience}
                  </Badge>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {course.total_lessons * 5} mins
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {course.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-white/5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{course.total_lessons} Lessons</span>
                  <span>{course.has_quiz ? "Quiz Included" : "Self-Study"}</span>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenCourse(course.slug)}
                  className="w-full"
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Start Learning
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Active Course Learning Modal */}
      <Dialog
        open={!!activeCourse}
        onClose={() => setActiveCourse(null)}
        title={activeCourse?.title || "Course Reader"}
        description={activeCourse?.description || ""}
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs text-slate-400">
              Lesson {activeLessonIdx + 1} of {activeCourse?.lessons.length || 0}
            </span>
            <Button variant="ghost" size="sm" onClick={() => setActiveCourse(null)}>
              Close
            </Button>
          </div>
        }
      >
        {activeCourse && (
          <div className="space-y-5">
            {/* Lessons Navigation Pill Bar */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar border-b border-slate-100 dark:border-white/5">
              {activeCourse.lessons.map((lesson, idx) => (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLessonIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    activeLessonIdx === idx
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 dark:bg-[#101827] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10"
                  }`}
                >
                  <span>{idx + 1}. {lesson.title}</span>
                </button>
              ))}
            </div>

            {/* Active Lesson Content */}
            {activeCourse.lessons[activeLessonIdx] && (
              <div className="space-y-4">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {activeCourse.lessons[activeLessonIdx].title}
                </h3>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                  {activeCourse.lessons[activeLessonIdx].content}
                </div>

                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleCompleteCurrentLesson}
                    loading={completingLesson}
                    leftIcon={<Check className="w-3.5 h-3.5" />}
                  >
                    Complete &amp; Next Lesson
                  </Button>
                </div>
              </div>
            )}

            {/* Interactive Quiz Section */}
            {activeCourse.quiz && (
              <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-amber-500" />
                    <span>Module Knowledge Check</span>
                  </h4>
                  <Badge variant="default" size="sm">
                    Passing: {activeCourse.quiz.passing_score}%
                  </Badge>
                </div>

                <div className="space-y-4">
                  {activeCourse.quiz.questions.map((q) => (
                    <div key={q.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 space-y-2 text-xs">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {q.question}
                      </div>
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => (
                          <label
                            key={optIdx}
                            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                              quizAnswers[String(q.id)] === optIdx
                                ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold"
                                : "hover:bg-slate-200 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`question-${q.id}`}
                              checked={quizAnswers[String(q.id)] === optIdx}
                              onChange={() => handleOptionSelect(q.id, optIdx)}
                              className="accent-emerald-500"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSubmitQuiz}
                    loading={quizSubmitting}
                    className="w-full"
                    leftIcon={<Award className="w-4 h-4" />}
                  >
                    Submit Quiz &amp; Claim Badge
                  </Button>
                </div>

                {quizResult && (
                  <div className={`p-4 rounded-xl border text-xs space-y-1.5 animate-fade-in ${
                    quizResult.passed
                      ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300"
                      : "bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-300"
                  }`}>
                    <div className="font-bold text-sm">
                      {quizResult.passed ? "Quiz Passed! Badge Unlocked!" : "Quiz Not Passed"}
                    </div>
                    <div>Score: {quizResult.score}% (Passing: {quizResult.passing_score}%)</div>
                    {quizResult.badge_earned && (
                      <div className="font-semibold pt-1">
                        🏆 New Achievement: {quizResult.badge_earned}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
