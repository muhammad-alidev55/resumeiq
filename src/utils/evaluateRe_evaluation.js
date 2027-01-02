import makeTailoredCv from "./makeTailoredCv.js";

const evaluateReevaluation = async (
  result,
  extractedText,
  jobDescription,
  clarificationCount,
  allAnswers
) => {

  if (result.questions?.length > 0 && clarificationCount < 2) {
    return {
      status: "needs_review",
      additionalInformationRequired: result.questions,
    };
  }

  const tailoredCv_Result = await makeTailoredCv(
    extractedText,
    jobDescription,
    allAnswers
  );

  if (result.eligibility.status === "not_eligible") {
    return {
      status: result.eligibility.status,
      cvStatus: "completed",
      tailoredCv_Result,
    }
  }

  return {
    status: result.eligibility.status,
    cvStatus: "completed",
    additionalInformationRequired: [],
    tailoredCv_Result,
    suggestions: result.suggestions || [],
  };
};

export default evaluateReevaluation;