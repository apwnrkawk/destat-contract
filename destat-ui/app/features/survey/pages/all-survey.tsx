import SurveyCard from "../components/survey-card";
import { SURVEY_ABI, SURVEY_FACTORY, SURVEY_FACTORY_ABI } from "../constant";
import { useEffect, useState } from "react";
import { createPublicClient, getContract, http } from "viem";
import { hardhat, kairos } from "viem/chains";
import { supabase } from "~/postgres/supaclient";
import type { Route } from "./+types/all-survey";

interface SurveyMeta {
  title: string;
  description: string;
  count: number;
  view: number | null;
  image: string | null;
  address: string;
}

// offchain data (Supabase view: survey + number of answers)
// SPA mode (ssr: false) => clientLoader instead of loader
export const clientLoader = async ({ request }: Route.ClientLoaderArgs) => {
  const { data, error } = await supabase()
    .from("all_survey_overview")
    .select("*");
  if (!error && data) {
    return data.map((s: any): SurveyMeta => {
      return {
        title: s.title!,
        description: s.description!,
        view: s.view,
        count: s.count!,
        image: s.image,
        address: s.id!,
      };
    });
  }
  return [] as SurveyMeta[];
};

export default function AllSurvey({ loaderData }: Route.ComponentProps) {
  const [surveys, setSurveys] = useState<SurveyMeta[]>(loaderData);

  const onChainLoader = async () => {
    const client = createPublicClient({
      // VITE_CHAIN=kairos on Vercel, default = local hardhat
      chain: import.meta.env.VITE_CHAIN === "kairos" ? kairos : hardhat,
      transport: http(),
    });
    const surveyFactoryContract = getContract({
      address: SURVEY_FACTORY,
      abi: SURVEY_FACTORY_ABI,
      client,
    });
    const surveys = await surveyFactoryContract.read.getSurveys();
    const surveyMetadata = await Promise.all(
      surveys.map(async (surveyAddress) => {
        const surveyContract = getContract({
          address: surveyAddress,
          abi: SURVEY_ABI,
          client,
        });
        const title = await surveyContract.read.title();
        const description = await surveyContract.read.description();
        const answers = await surveyContract.read.getAnswers();
        return {
          title,
          description,
          count: answers.length,
          view: null,
          image: null,
          address: surveyAddress,
        };
      })
    );
    return surveyMetadata;
  };

  // onchain data (number of answers) refreshes the counts from the database
  useEffect(() => {
    const onChainData = async () => {
      const onchainSurveys = await onChainLoader();
      const counts = new Map(onchainSurveys.map((o) => [o.address, o.count]));
      setSurveys((prev) =>
        prev.map((s) => ({ ...s, count: counts.get(s.address) ?? s.count }))
      );
    };
    onChainData().catch(console.log);
  }, []);

  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-2xl font-extrabold">Live Surveys</h1>
        <span className="font-light">Join the surveys!</span>
      </div>
      {surveys.map((survey) => (
        <SurveyCard
          key={survey.address}
          title={survey.title}
          description={survey.description}
          view={survey.view ?? 0}
          count={survey.count}
          address={survey.address}
          image={
            survey.image ?? "https://avatars.githubusercontent.com/u/18018028?v=4"
          }
        />
      ))}
    </div>
  );
}
