// Turns "materials the student marked as reviewed" + "their attempts" into before/after accuracy per topic.
// Nothing is stored for this: it is calculated from data we already load.

const toPercent = (correct, total) => (total ? Math.round((correct / total) * 1000) / 10 : null);

function addTopicTotals(totals, attempt, topic) {
  const result = attempt.byTopic?.[topic];
  if (result) {
    totals.correct += result.correct;
    totals.total += result.total;
  }
}

export function getReviewProgress(logs, attempts) {
  // one row per topic; the review date is the first time a material of that topic was marked reviewed
  const byTopic = new Map();
  logs.forEach((log) => {
    const key = JSON.stringify([log.subject, log.topic]);
    const row = byTopic.get(key) ?? {
      subject: log.subject,
      topic: log.topic,
      reviewedAt: log.accessDate,
      materials: [],
    };
    if (Date.parse(log.accessDate) < Date.parse(row.reviewedAt)) row.reviewedAt = log.accessDate;
    row.materials.push(log.title);
    byTopic.set(key, row);
  });

  return [...byTopic.values()]
    .map((row) => {
      const before = { correct: 0, total: 0 };
      const after = { correct: 0, total: 0 };
      attempts
        .filter((attempt) => attempt.subject === row.subject)
        .forEach((attempt) => {
          const isAfter = Date.parse(attempt.dateTaken) >= Date.parse(row.reviewedAt);
          addTopicTotals(isAfter ? after : before, attempt, row.topic);
        });

      const beforeScore = toPercent(before.correct, before.total);
      const afterScore = toPercent(after.correct, after.total);
      return {
        ...row,
        beforeScore,
        afterScore,
        afterQuestions: after.total,
        change: beforeScore !== null && afterScore !== null ? Math.round((afterScore - beforeScore) * 10) / 10 : null,
      };
    })
    .sort((first, second) => Date.parse(second.reviewedAt) - Date.parse(first.reviewedAt));
}
