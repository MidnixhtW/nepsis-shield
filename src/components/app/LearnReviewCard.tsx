import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { dueReviews, useLearnState } from "@/lib/learnByHeart";
import css from "./LearnReviewCard.module.css";

// Today: shown only when sections learned by heart are due for review.
export function LearnReviewCard() {
  const due = dueReviews(useLearnState());
  if (!due.length) return null;
  const prayers = [...new Set(due.map((item) => item.prayer.title))];
  const minutes = Math.max(1, Math.round(due.length / 2));

  return (
    <section aria-label="Review today" className={css.card}>
      <div className={css.body}>
        <p className={css.title}>Review today, {due.length} section{due.length === 1 ? "" : "s"}, about {minutes} min</p>
        <p className={css.prayers}>{prayers.join(", ")}</p>
      </div>
      <Button asChild size="sm">
        <Link to="/learn?tab=byheart&review=1">Review</Link>
      </Button>
    </section>
  );
}
