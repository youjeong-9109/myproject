"use client";

import { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  CalendarDaysIcon,
  MapPinIcon,
  UsersIcon,
  ComputerDesktopIcon,
  ChevronDownIcon,
} from "@heroicons/react/16/solid";

interface FormData {
  name: string;
  email: string;
  department: string;
  position: string;
  aiExperience: string;
  learningGoal: string;
  dietary: string;
}

const emptyForm: FormData = {
  name: "",
  email: "",
  department: "",
  position: "",
  aiExperience: "",
  learningGoal: "",
  dietary: "",
};

const DEPARTMENTS = ["프로덕트", "마케팅", "세일즈", "컨설팅", "개발", "디자인", "경영지원", "기타"];
const POSITIONS = ["사원", "대리", "과장", "차장", "부장", "임원"];
const AI_EXPERIENCES = [
  "처음이에요",
  "ChatGPT 정도 써봤어요",
  "Claude도 써봤어요",
  "Claude Code까지 써봤어요",
];
const LEARNING_GOALS = ["업무 자동화", "데이터 분석", "웹서비스 만들기", "AI 도구 전반", "기타"];

const labelCls = "block text-xs text-neutral-400 mb-1.5";
const inputCls =
  "w-full h-10 px-3 text-sm bg-white/5 focus:bg-white/10 text-white placeholder:text-neutral-600 outline-none transition-colors";

function SelectField({
  value,
  onChange,
  options,
  error,
  label,
  required,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  error?: string;
  label: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className={labelCls}>
        {label} {required && "*"}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} appearance-none pr-8 ${!value ? "text-neutral-600" : "text-white"}`}
        >
          <option value="" disabled className="bg-neutral-900 text-neutral-400">
            선택하세요
          </option>
          {options.map((v) => (
            <option key={v} value={v} className="bg-neutral-900 text-white">
              {v}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500" />
      </div>
      {error && <p className="mt-1 text-xs text-orange-500">{error}</p>}
    </div>
  );
}

export default function Page() {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const submittedEmails = useRef(new Set<string>());

  const set = (field: keyof FormData) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): Partial<Record<keyof FormData, string>> => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) e.name = "이름을 입력해주세요";
    if (!form.email.trim()) {
      e.email = "이메일을 입력해주세요";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = "올바른 이메일 형식을 입력해주세요";
    } else if (submittedEmails.current.has(form.email.toLowerCase())) {
      e.email = "이미 신청된 이메일입니다";
    }
    if (!form.department) e.department = "소속 팀/부서를 선택해주세요";
    if (!form.position) e.position = "직급을 선택해주세요";
    if (!form.aiExperience) e.aiExperience = "AI 도구 사용 경험을 선택해주세요";
    if (!form.learningGoal) e.learningGoal = "배우고 싶은 것을 선택해주세요";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (!supabase) {
      setSubmitError("서비스 설정 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    const { error } = await supabase.from("signups").insert({
      name: form.name,
      email: form.email,
      department: form.department,
      position: form.position,
      ai_experience: form.aiExperience,
      learning_goal: form.learningGoal,
      dietary_restrictions: form.dietary || null,
    });
    setSubmitting(false);
    if (error) {
      if (error.code === "23505") {
        setErrors((prev) => ({ ...prev, email: "이미 신청된 이메일입니다" }));
      } else {
        setSubmitError("신청 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      }
      return;
    }
    submittedEmails.current.add(form.email.toLowerCase());
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <main className="min-h-screen bg-neutral-950 flex items-center justify-center px-6">
        <p className="text-center leading-relaxed">
          <span className="text-white text-lg">신청이 완료되었습니다! 🎉</span>
          <br />
          <span className="text-neutral-400 text-base">당일 노트북 꼭 챙겨오세요.</span>
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-2xl mx-auto px-6">

        {/* 헤드라인 */}
        <section className="py-16">
          <h1 className="text-2xl md:text-4xl font-semibold">
            AI 바이브 코딩 마스터클래스
          </h1>
          <p className="text-lg text-neutral-400 mt-3">
            코딩 없이 AI로 업무 도구를 만드는 법
          </p>
          <p className="text-base text-neutral-300 leading-relaxed max-w-lg mt-6">
            AI에게 말로 지시하면 앱이 만들어집니다.
            코딩 경험이 전혀 없어도 괜찮아요.
            4시간이면 여러분만의 업무 도구를 직접 만들 수 있습니다.
          </p>
        </section>

        {/* 행사 정보 2×2 그리드 */}
        <section className="border-t border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="flex items-start gap-3 py-8 border-b border-white/10 md:border-r md:pr-8">
              <CalendarDaysIcon className="size-4 shrink-0 mt-0.5 text-neutral-500" />
              <div>
                <p className="text-xs text-neutral-400 mb-1">일시</p>
                <p className="text-sm">2026년 4월 2일 (목) 오후 1시–5시</p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-8 border-b border-white/10 md:pl-8">
              <MapPinIcon className="size-4 shrink-0 mt-0.5 text-neutral-500" />
              <div>
                <p className="text-xs text-neutral-400 mb-1">장소</p>
                <p className="text-sm">본사 대회의실</p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-8 border-b border-white/10 md:border-b-0 md:border-r md:pr-8">
              <UsersIcon className="size-4 shrink-0 mt-0.5 text-neutral-500" />
              <div>
                <p className="text-xs text-neutral-400 mb-1">대상</p>
                <p className="text-sm">전 직원 (개발/비개발 무관)</p>
              </div>
            </div>
            <div className="flex items-start gap-3 py-8 md:pl-8">
              <ComputerDesktopIcon className="size-4 shrink-0 mt-0.5 text-neutral-500" />
              <div>
                <p className="text-xs text-neutral-400 mb-1">준비물</p>
                <p className="text-sm">개인 노트북</p>
              </div>
            </div>
          </div>
        </section>

        {/* 신청 폼 */}
        <section className="border-t border-white/10 py-16">
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-5">
              <div>
                <label className={labelCls}>이름 *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => set("name")(e.target.value)}
                  className={inputCls}
                  placeholder="홍길동"
                />
                {errors.name && <p className="mt-1 text-xs text-orange-500">{errors.name}</p>}
              </div>

              <div>
                <label className={labelCls}>이메일 *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email")(e.target.value)}
                  className={inputCls}
                  placeholder="name@company.com"
                />
                {errors.email && <p className="mt-1 text-xs text-orange-500">{errors.email}</p>}
              </div>

              <SelectField
                label="소속 팀/부서"
                required
                value={form.department}
                onChange={set("department")}
                options={DEPARTMENTS}
                error={errors.department}
              />

              <SelectField
                label="직급"
                required
                value={form.position}
                onChange={set("position")}
                options={POSITIONS}
                error={errors.position}
              />

              <SelectField
                label="AI 도구 사용 경험"
                required
                value={form.aiExperience}
                onChange={set("aiExperience")}
                options={AI_EXPERIENCES}
                error={errors.aiExperience}
              />

              <SelectField
                label="강의에서 가장 배우고 싶은 것"
                required
                value={form.learningGoal}
                onChange={set("learningGoal")}
                options={LEARNING_GOALS}
                error={errors.learningGoal}
              />

              <div>
                <label className={labelCls}>식이 제한이나 알레르기</label>
                <input
                  type="text"
                  value={form.dietary}
                  onChange={(e) => set("dietary")(e.target.value)}
                  className={inputCls}
                  placeholder="간식 준비 참고용"
                />
              </div>
            </div>

            {submitError && (
              <p className="mt-4 text-xs text-orange-500">{submitError}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="mt-8 w-full h-10 rounded-full bg-orange-500 hover:bg-orange-400 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {submitting ? "신청 중..." : "신청하기"}
            </button>
          </form>
        </section>

        {/* 푸터 */}
        <footer className="border-t border-white/10 py-8">
          <p className="text-xs text-neutral-500">powered by listeningmind ☕</p>
        </footer>

      </div>
    </div>
  );
}
