import { HomeView } from "@/components/home/home-view";
import { getPredictions } from "@/lib/toddlab/store";

// Reads the backend payload at request time (predictions.json), like /predictions.
export const dynamic = "force-dynamic";

export default function HomePage() {
  const { meta, books } = getPredictions();
  const firstBook = books[0];
  const firstPrediction = firstBook?.predictions[0] ?? null;
  return (
    <HomeView
      predictions={{
        n: meta.n_predictions,
        books: meta.n_books,
        verdicts: meta.verdicts,
        first:
          firstBook && firstPrediction
            ? {
                book: firstBook.title,
                year: firstBook.year,
                text: firstPrediction.text,
                textFr: firstPrediction.text_fr,
                verdict: firstPrediction.verdict,
              }
            : null,
      }}
    />
  );
}
