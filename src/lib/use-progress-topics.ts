"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";

type ProgressTopics = {
  subjects: Array<{ weakTopics: string[]; strongTopics: string[] }>;
};

export function useProgressTopics() {
  const [data, setData] = useState<ProgressTopics | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<ProgressTopics>("/api/progress").then(
      (result) => { if (!cancelled) setData(result); },
      () => { if (!cancelled) setError(true); }
    );
    return () => { cancelled = true; };
  }, []);

  return {
    weakTopics: [...new Set(data?.subjects.flatMap((subject) => subject.weakTopics) ?? [])],
    strongTopics: [...new Set(data?.subjects.flatMap((subject) => subject.strongTopics) ?? [])],
    loading: !data && !error,
    error,
  };
}
