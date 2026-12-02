import { supabase } from "~/postgres/supaclient";
import TrendCard from "../components/trend-card";
import { TrendChart } from "../components/trend-chart";
import { DateTime } from "luxon";
import { getNumberData } from "../query";
import type { Route } from "./+types/dashboard";

// [Number]
// Visitors
// Live Surveys
// Archived Surveys

// [Graph]
// time x Live Surveys
// time x Archived Surveys

const data = [
  { date: "2025-10-01", data: 186 },
  { date: "2025-10-02", data: 192 },
  { date: "2025-10-03", data: 178 },
  { date: "2025-10-04", data: 201 },
  { date: "2025-10-05", data: 195 },
  { date: "2025-10-06", data: 188 },
  { date: "2025-10-07", data: 190 },
  { date: "2025-10-08", data: 183 },
  { date: "2025-10-09", data: 199 },
  { date: "2025-10-10", data: 205 },
  { date: "2025-10-11", data: 197 },
  { date: "2025-10-12", data: 184 },
  { date: "2025-10-13", data: 193 },
  { date: "2025-10-14", data: 189 },
];

// SPA mode (ssr: false) => clientLoader instead of loader
export const clientLoader = async ({ request }: Route.ClientLoaderArgs) => {
  // count today's visit
  await supabase().rpc("increment_daily_visitor", {
    day: DateTime.now().startOf("day").toISO({ includeOffset: false })!,
  });
  const thisWeekStart = DateTime.now()
    .startOf("week")
    .toISO({ includeOffset: false })!;
  const thisWeekEnd = DateTime.now().toISO({ includeOffset: false })!;
  const lastWeekStart = DateTime.now()
    .startOf("week")
    .minus({ week: 1 })
    .toISO({ includeOffset: false })!;

  // graph data: daily live survey count
  const { data: liveSurveyCount } = await supabase()
    .from("daily_live_survey")
    .select("count, created_at");
  let formedLivedSurveyCount: { date: string; data: number }[] = [];
  if (liveSurveyCount) {
    formedLivedSurveyCount = liveSurveyCount.map((c) => {
      return {
        date: c.created_at!,
        data: c.count ?? 0,
      };
    });
  }

  // last week: lastWeekStart ~ thisWeekStart / this week: thisWeekStart ~ now
  const numberData = await getNumberData(
    lastWeekStart,
    thisWeekStart,
    thisWeekEnd
  );
  return { ...numberData, formedLivedSurveyCount };
};

export default function Dashboard({ loaderData }: Route.ComponentProps) {
  return (
    <div>
      <div className="grid grid-cols-3 gap-5 mt-10">
        <TrendCard
          title={"Total Visitors"}
          value={loaderData.value}
          trendValue={loaderData.trendValue + "%"}
          trendMessage={loaderData.upAndDown ? "Trending Up" : "Trending Down"}
          periodMessage={"last 7 days"}
        />
        <TrendCard
          title={"Live Surveys"}
          value={"123"}
          trendValue={"200%"}
          trendMessage={"Trending up"}
          periodMessage={"last 6 months"}
        />
        <TrendCard
          title={"Archived Surveys"}
          value={"123,123"}
          trendValue={"200%"}
          trendMessage={"Trending up"}
          periodMessage={"last 6 months"}
        />
      </div>
      <div className="grid grid-cols-2 mt-5 gap-5">
        <TrendChart
          title={"Live Surveys"}
          description={"Daily live survey count"}
          trendMessage={""}
          periodMessage={""}
          chartData={loaderData.formedLivedSurveyCount}
        />
        <TrendChart
          title={"Archived Surveys"}
          description={"Daily archived surveys count"}
          trendMessage={""}
          periodMessage={""}
          chartData={data}
        />
      </div>
    </div>
  );
}
