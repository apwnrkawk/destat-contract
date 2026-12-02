import { Form, useFetcher } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import type { Route } from "./+types/create-survey";
import { useEffect, useState } from "react";
import {
  useAccount,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { decodeEventLog, parseEther } from "viem";
import { SURVEY_FACTORY, SURVEY_FACTORY_ABI } from "../constant";
import { supabase } from "~/postgres/supaclient";

// SPA mode (ssr: false) => clientAction instead of action
export const clientAction = async ({ request }: Route.ClientActionArgs) => {
  const formData = await request.formData();
  const metadata = JSON.parse(formData.get("metadata") as string);
  const imageFile = formData.get("image") as File;

  const { data, error } = await supabase()
    .storage.from("images")
    .upload(metadata.id, imageFile);
  if (error) {
    console.log(error);
    return;
  }
  const { data: publicUrl } = supabase()
    .storage.from("images")
    .getPublicUrl(data.path);
  const { error: insertError } = await supabase()
    .from("survey")
    .insert({
      id: metadata.id,
      title: metadata.title,
      description: metadata.description,
      target_number: Number(metadata.targetNumber),
      reward_amount: metadata.rewardAmount,
      image: publicUrl.publicUrl,
      questions: metadata.questions,
      owner: metadata.owner,
    });
  if (insertError) {
    console.log(insertError);
  }
};

// [2, 3, 2]
export default function CreateSurvey() {
  const [options, setOptions] = useState([1]);
  const [image, setImage] = useState("");
  const [formImage, setFormImage] = useState<File>();
  const { data: hash, writeContract, error: writeError } = useWriteContract();

  // show transaction errors (wrong network, rejected, reverted, ...)
  useEffect(() => {
    if (writeError) {
      console.log(writeError);
      alert(writeError.message.slice(0, 400));
    }
  }, [writeError]);
  const { data: receipt, isFetched } = useWaitForTransactionReceipt({
    hash,
  });
  const [surveyMeta, setSurveyMeta] = useState({});
  const { address } = useAccount();
  const fetcher = useFetcher();

  const uploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const file = e.target.files[0];
      setFormImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addQuestion = () => {
    setOptions([...options, 1]);
  };
  const deleteQuestion = () => {
    if (options.length <= 1) return;
    setOptions(options.slice(0, options.length - 1));
  };
  const addOption = (i: number) => {
    setOptions(options.map((o, j) => (i == j ? o + 1 : o)));
  };
  const deleteOption = (i: number) => {
    if (options[i] <= 1) return;
    setOptions(options.map((o, j) => (i == j ? o - 1 : o)));
  };

  interface Question {
    question: string;
    options: string[];
  }
  const createSurvey = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const questions: Question[] = [];
    const formData = new FormData(e.currentTarget);
    const questionsData = formData.getAll("q") as string[];
    questionsData.map((q, i) => {
      const options = formData.getAll(i.toString()) as string[];
      questions.push({
        question: q,
        options,
      });
    });
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const targetNumber = formData.get("target") as string;
    const poolSize = formData.get("pool") as string;
    if (!address) {
      alert("Please connect wallet before creating a survey");
      return;
    }
    if (!formImage) {
      alert("Please upload an image");
      return;
    }
    writeContract({
      address: SURVEY_FACTORY,
      abi: SURVEY_FACTORY_ABI,
      functionName: "createSurvey",
      args: [
        {
          title,
          description,
          targetNumber: BigInt(targetNumber),
          questions,
        },
      ],
      value: parseEther(poolSize),
    });
    setSurveyMeta({
      title,
      description,
      targetNumber,
      rewardAmount: Number(poolSize) / Number(targetNumber),
      questions,
      owner: address,
    });
  };

  // after the transaction is confirmed: read the new survey address from the
  // SurveyCreated event, then send metadata + image to the (client) action
  useEffect(() => {
    if (!isFetched || !receipt || !formImage) return;
    let contractAddress: string | undefined;
    for (const log of receipt.logs) {
      try {
        const event = decodeEventLog({
          abi: SURVEY_FACTORY_ABI,
          data: log.data,
          topics: log.topics,
        });
        if (event.eventName === "SurveyCreated") {
          contractAddress = (event.args as readonly unknown[])[0] as string;
        }
      } catch {
        // log from another contract
      }
    }
    if (!contractAddress) return;
    const formData = new FormData();
    formData.append(
      "metadata",
      JSON.stringify({ ...surveyMeta, id: contractAddress })
    );
    formData.append("image", formImage);
    fetcher.submit(formData, {
      method: "post",
      encType: "multipart/form-data",
    });
  }, [receipt]);

  return (
    <div className="flex justify-center w-full">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Create Survey</CardTitle>
          <CardDescription>
            Build and publish a new survey to collect reliable responses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form onSubmit={(e) => createSurvey(e)} encType="multipart/form-data">
            <label className="flex flex-col mb-4">
              <h1 className="font-bold">Title</h1>
              <Input type="text" name="title" />
            </label>
            <label className="flex flex-col mb-4">
              <h1 className="font-bold">Description</h1>
              <Input type="text" name="description" />
            </label>
            <label className="flex flex-col mb-4">
              <h1 className="font-bold mb-2">Target Number</h1>
              <Input type="number" name="target" />
            </label>
            <label className="flex flex-col mb-4">
              <h1 className="font-bold mb-2">Reward Pool Size</h1>
              <Input type="number" name="pool" placeholder="" />
            </label>

            <h1 className="font-bold mb-2">Questions</h1>
            {options.map((n, i) => (
              <div key={i} className="my-4">
                <Input type="text" placeholder="Question" name="q" />
                <div>
                  {Array.from({ length: n }).map((_, j) => (
                    <div key={j} className="flex items-center">
                      {j == n - 1 && j != 0 ? (
                        <Button
                          type="button"
                          onClick={() => deleteOption(i)}
                          className="h-8 w-8 rounded-full mr-1 bg-red-200"
                        >
                          -
                        </Button>
                      ) : (
                        <div className="h-8 w-8 rounded-full mr-1.5"></div>
                      )}
                      <Input
                        type="text"
                        placeholder="Option"
                        name={i.toString()}
                      />
                      {j == n - 1 && (
                        <Button
                          type="button"
                          onClick={() => addOption(i)}
                          className="h-8 w-8 rounded-full ml-1 bg-gray-300"
                        >
                          +
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex justify-center items-center mb-4">
              <Button
                type="button"
                onClick={() => deleteQuestion()}
                className="h-8 w-8 rounded-full mr-1 bg-red-200"
              >
                -
              </Button>
              <Button
                type="button"
                onClick={() => addQuestion()}
                className="h-8 w-8 rounded-full ml-1 bg-gray-300"
              >
                +
              </Button>
            </div>
            <h1 className="font-bold mb-2">Upload File</h1>
            <Card className="w-full">
              <CardContent>
                <div className="flex justify-center items-center relative">
                  {image ? (
                    <div className="flex justify-center items-center w-[300px] h-[300px] border-2 rounded-2xl">
                      <img
                        src={image}
                        className="rounded-2xl object-cover w-[300px] h-[300px]"
                      />
                    </div>
                  ) : (
                    <div className="flex justify-center items-center w-[300px] h-[300px] border-2 rounded-2xl">
                      +
                    </div>
                  )}
                  <label className="absolute w-[300px] h-[300px] top-0">
                    <Input
                      type="file"
                      className="hidden"
                      name="image"
                      onChange={uploadFile}
                    />
                  </label>
                </div>
              </CardContent>
            </Card>
            <Button type="submit">Create</Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
