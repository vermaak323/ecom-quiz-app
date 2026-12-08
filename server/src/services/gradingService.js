const { QUESTION_BANK, TOTAL_QUESTIONS } = require('../constants/questionBank');

/**
 * Grades a student's submitted answers server-side against QUESTION_BANK.
 * Awards 1 mark per correct answer with no negative marking.
 *
 * @param {Record<string, 'A' | 'B' | 'C' | 'D'>} [answersMap={}]
 */
function evaluateSubmission(answersMap = {}) {
  let marks = 0;
  let attemptedCount = 0;

  const storedAnswers = [];
  const review = [];

  for (const question of QUESTION_BANK) {
    const rawSelection = answersMap[String(question.id)];
    const selectedOption = rawSelection || null;

    if (selectedOption !== null) {
      attemptedCount += 1;
    }

    const isCorrect = selectedOption === question.correctOption;
    if (isCorrect) {
      marks += 1;
    }

    storedAnswers.push({
      questionId: question.id,
      selectedOption,
      correctOption: question.correctOption,
      isCorrect,
    });

    review.push({
      id: question.id,
      module: question.module,
      question: question.question,
      options: question.options,
      selectedOption,
      correctOption: question.correctOption,
      isCorrect,
      explanation: question.explanation,
    });
  }

  const percentage = Number(((marks / TOTAL_QUESTIONS) * 100).toFixed(2));

  return {
    marks,
    totalMarks: TOTAL_QUESTIONS,
    percentage,
    attemptedCount,
    storedAnswers,
    review,
  };
}

module.exports = {
  evaluateSubmission,
};
