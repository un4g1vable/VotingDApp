"use client";

import Link from "next/link";
import { ballot, question } from "./question";
import { useReadContract } from "wagmi";

export default function Results() {
  const { data, isError } = useReadContract({
    ...ballot,
    chainId: 31337,
    query: { refetchInterval: 2000 },
    functionName: "results",
  });
  return (
    <article className="ballot">
      <p className="eyebrow">Результаты голосования</p>
      <h1>{question}</h1>
      {data ? (
        <section className="counts" aria-label="Результаты">
          <div>
            <span>За</span>
            <strong>{String(data[0])}</strong>
          </div>
          <div>
            <span>Против</span>
            <strong>{String(data[1])}</strong>
          </div>
        </section>
      ) : (
        <p role="status">
          {isError ? "Не удалось прочитать результаты. Проверьте локальную сеть." : "Загрузка результатов…"}
        </p>
      )}
      <Link className="vote-action" href="/vote">
        Открыть бюллетень →
      </Link>
    </article>
  );
}
