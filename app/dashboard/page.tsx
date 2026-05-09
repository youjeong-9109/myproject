"use client";

import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Doughnut, Bar, Pie, Line } from "react-chartjs-2";
import { supabase } from "@/lib/supabase";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

// ── 타입 ──────────────────────────────────────────────────────────────
interface Signup {
  id: string;
  created_at: string;
  name: string;
  email: string;
  department: string;
  position: string;
  ai_experience: string;
  learning_goal: string;
  dietary_restrictions: string | null;
}

// ── 카테고리 상수 ──────────────────────────────────────────────────────
const DEPARTMENTS = ["프로덕트", "마케팅", "세일즈", "컨설팅", "개발", "디자인", "경영지원", "기타"];
const AI_EXPERIENCES = [
  "처음이에요",
  "ChatGPT 정도 써봤어요",
  "Claude도 써봤어요",
  "Claude Code까지 써봤어요",
];
const LEARNING_GOALS = ["업무 자동화", "데이터 분석", "웹서비스 만들기", "AI 도구 전반", "기타"];

const CHART_COLORS = [
  "#f97316", "#a78bfa", "#34d399", "#f472b6",
  "#fbbf24", "#a3e635", "#94a3b8", "#fb923c",
];

// ── 헬퍼 ──────────────────────────────────────────────────────────────
const toSeoulYMD = (date: Date): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date); // YYYY-MM-DD

const normalize = (value: string, validValues: string[]): string =>
  validValues.includes(value) ? value : "기타";

const getMostCommon = (values: string[]): string => {
  if (values.length === 0) return "-";
  const counts: Record<string, number> = {};
  values.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
};

const formatDateTime = (iso: string): string =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));

const count = (items: string[], key: string) =>
  items.filter((v) => v === key).length;

// ── 공통 차트 옵션 ─────────────────────────────────────────────────────
const tooltipDefaults = {
  backgroundColor: "#171717",
  titleColor: "#ffffff",
  bodyColor: "#a3a3a3",
  borderColor: "rgba(255,255,255,0.1)",
  borderWidth: 1,
  padding: 10,
};

const legendDefaults = {
  labels: {
    color: "#a3a3a3",
    font: { family: "Pretendard, sans-serif", size: 11 },
    boxWidth: 10,
    padding: 14,
  },
};

const scaleDefaults = {
  ticks: { color: "#737373", font: { family: "Pretendard, sans-serif", size: 11 } },
  grid: { color: "rgba(255,255,255,0.05)" },
  border: { color: "rgba(255,255,255,0.05)" },
};

// ── 메인 컴포넌트 ──────────────────────────────────────────────────────
export default function DashboardPage() {
  const [signups, setSignups] = useState<Signup[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const load = async () => {
      if (!supabase) {
        setFetchError("Supabase가 설정되지 않았습니다.");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("signups")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        setFetchError("데이터를 불러오지 못했습니다.");
      } else {
        setSignups(data ?? []);
      }
      setLoading(false);
    };
    load();
  }, []);

  // ── 통계 계산 ─────────────────────────────────────────────────────
  const todayYMD = toSeoulYMD(new Date());
  const totalCount = signups.length;
  const todayCount = signups.filter(
    (s) => toSeoulYMD(new Date(s.created_at)) === todayYMD
  ).length;
  const topDept = getMostCommon(signups.map((s) => s.department));
  const topAI = getMostCommon(signups.map((s) => s.ai_experience));

  // ── 차트 데이터 ────────────────────────────────────────────────────
  const depts = signups.map((s) => normalize(s.department, DEPARTMENTS));
  const experiences = signups.map((s) => normalize(s.ai_experience, AI_EXPERIENCES));
  const goals = signups.map((s) => normalize(s.learning_goal, LEARNING_GOALS));

  const doughnutData = {
    labels: DEPARTMENTS,
    datasets: [{
      data: DEPARTMENTS.map((d) => count(depts, d)),
      backgroundColor: CHART_COLORS.slice(0, DEPARTMENTS.length),
      borderWidth: 0,
    }],
  };

  const barData = {
    labels: AI_EXPERIENCES,
    datasets: [{
      label: "인원",
      data: AI_EXPERIENCES.map((e) => count(experiences, e)),
      backgroundColor: "#f97316",
      borderRadius: 3,
    }],
  };

  const pieData = {
    labels: LEARNING_GOALS,
    datasets: [{
      data: LEARNING_GOALS.map((g) => count(goals, g)),
      backgroundColor: CHART_COLORS.slice(0, LEARNING_GOALS.length),
      borderWidth: 0,
    }],
  };

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return toSeoulYMD(d);
  });
  const lineData = {
    labels: last7Days.map((ymd) => {
      const [, m, d] = ymd.split("-");
      return `${parseInt(m)}/${parseInt(d)}`;
    }),
    datasets: [{
      label: "신청",
      data: last7Days.map((ymd) =>
        signups.filter((s) => toSeoulYMD(new Date(s.created_at)) === ymd).length
      ),
      borderColor: "#f97316",
      backgroundColor: "rgba(249,115,22,0.1)",
      fill: true,
      tension: 0.4,
      pointBackgroundColor: "#f97316",
      pointRadius: 4,
    }],
  };

  // ── 렌더 ──────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-6xl mx-auto px-6">

        {/* 헤더 */}
        <section className="py-12">
          <h1 className="text-2xl font-semibold">관리자 대시보드</h1>
          <p className="text-sm text-neutral-400 mt-1">AI 바이브 코딩 마스터클래스 — 신청 현황</p>
        </section>

        {/* 에러 */}
        {fetchError && (
          <p className="text-sm text-orange-500 pb-8">{fetchError}</p>
        )}

        {/* 요약 카드 4개 */}
        <section className="border-t border-white/10">
          <div className="grid grid-cols-2 md:grid-cols-4">
            <div className="py-8 px-6 border-b border-r border-white/10 md:border-b-0">
              <p className="text-xs text-neutral-400 mb-2">총 신청 인원</p>
              <p className="text-3xl font-semibold">{loading ? "—" : totalCount}<span className="text-sm font-normal text-neutral-400 ml-1">명</span></p>
            </div>
            <div className="py-8 px-6 border-b border-white/10 md:border-b-0 md:border-r">
              <p className="text-xs text-neutral-400 mb-2">오늘 신청</p>
              <p className="text-3xl font-semibold">{loading ? "—" : todayCount}<span className="text-sm font-normal text-neutral-400 ml-1">명</span></p>
            </div>
            <div className="py-8 px-6 border-r border-white/10">
              <p className="text-xs text-neutral-400 mb-2">가장 많은 팀</p>
              <p className="text-xl font-semibold truncate">{loading ? "—" : topDept}</p>
            </div>
            <div className="py-8 px-6">
              <p className="text-xs text-neutral-400 mb-2">가장 많은 AI 레벨</p>
              <p className="text-sm font-semibold leading-snug">{loading ? "—" : topAI}</p>
            </div>
          </div>
        </section>

        {/* 차트 섹션 */}
        <section className="border-t border-white/10">
          {!mounted ? (
            <div className="py-24 text-center text-sm text-neutral-600">차트 로딩 중...</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2">
              {/* 소속 팀 도넛 */}
              <div className="py-10 lg:pr-10 border-b border-white/10 lg:border-r">
                <p className="text-xs text-neutral-400 mb-6">소속 팀별 신청 분포</p>
                <div className="h-64">
                  <Doughnut
                    data={doughnutData}
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: legendDefaults, tooltip: { callbacks: {}, ...tooltipDefaults } },
                    }}
                  />
                </div>
              </div>

              {/* AI 경험 수평 바 */}
              <div className="py-10 lg:pl-10 border-b border-white/10">
                <p className="text-xs text-neutral-400 mb-6">AI 도구 사용 경험 분포</p>
                <div className="h-64">
                  <Bar
                    data={barData}
                    options={{
                      maintainAspectRatio: false,
                      indexAxis: "y" as const,
                      plugins: { legend: { display: false }, tooltip: { ...tooltipDefaults } },
                      scales: { x: { ...scaleDefaults, beginAtZero: true, ticks: { ...scaleDefaults.ticks, stepSize: 1 } }, y: scaleDefaults },
                    }}
                  />
                </div>
              </div>

              {/* 배우고 싶은 것 파이 */}
              <div className="py-10 lg:pr-10 border-b border-white/10 lg:border-b-0 lg:border-r">
                <p className="text-xs text-neutral-400 mb-6">가장 배우고 싶은 것 분포</p>
                <div className="h-64">
                  <Pie
                    data={pieData}
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: legendDefaults, tooltip: { ...tooltipDefaults } },
                    }}
                  />
                </div>
              </div>

              {/* 일별 신청 라인 */}
              <div className="py-10 lg:pl-10 border-b border-white/10 lg:border-b-0">
                <p className="text-xs text-neutral-400 mb-6">일별 신청 추이 (최근 7일)</p>
                <div className="h-64">
                  <Line
                    data={lineData}
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false }, tooltip: { ...tooltipDefaults } },
                      scales: {
                        x: scaleDefaults,
                        y: { ...scaleDefaults, beginAtZero: true, ticks: { ...scaleDefaults.ticks, stepSize: 1 } },
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 신청자 테이블 */}
        <section className="border-t border-white/10 py-10">
          <p className="text-xs text-neutral-400 mb-6">
            신청자 목록 <span className="ml-2 text-white">{totalCount}명</span>
          </p>

          {loading ? (
            <p className="text-sm text-neutral-600 py-8">불러오는 중...</p>
          ) : signups.length === 0 ? (
            <p className="text-sm text-neutral-600 py-8">신청 데이터가 없습니다.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-max text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    {["이름", "이메일", "소속 팀", "직급", "AI 경험", "배우고 싶은 것", "식이 제한", "신청일시"].map((col) => (
                      <th key={col} className="text-left text-xs text-neutral-400 font-normal pb-3 pr-6 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {signups.map((s) => (
                    <tr key={s.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="py-3 pr-6 whitespace-nowrap">{s.name}</td>
                      <td className="py-3 pr-6 text-neutral-300 whitespace-nowrap">{s.email}</td>
                      <td className="py-3 pr-6 whitespace-nowrap">{s.department}</td>
                      <td className="py-3 pr-6 whitespace-nowrap">{s.position}</td>
                      <td className="py-3 pr-6 text-neutral-300 whitespace-nowrap">{s.ai_experience}</td>
                      <td className="py-3 pr-6 text-neutral-300 whitespace-nowrap">{s.learning_goal}</td>
                      <td className="py-3 pr-6 whitespace-nowrap">
                        {s.dietary_restrictions ? (
                          <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-300 rounded text-xs">
                            {s.dietary_restrictions}
                          </span>
                        ) : (
                          <span className="text-neutral-600">—</span>
                        )}
                      </td>
                      <td className="py-3 text-neutral-500 whitespace-nowrap text-xs">
                        {formatDateTime(s.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="border-t border-white/10 py-8">
          <p className="text-xs text-neutral-500">powered by listeningmind ☕</p>
        </footer>

      </div>
    </div>
  );
}
