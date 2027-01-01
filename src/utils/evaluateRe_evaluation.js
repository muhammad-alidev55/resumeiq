import makeTailoredCv from "./makeTailoredCv.js";

const evaluateReevaluation = async (
  result,
  extractedText,
  jobDescription,
  clarificationCount,
  allAnswers,
  previousEligibility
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

  if (previousEligibility === "not_eligible") {
    return {
      success: true,
      cvStatus: "completed",
      tailoredCv_Result,
    }
  }

  return {
    status: previousEligibility,
    cvStatus: "completed",
    additionalInformationRequired: [],
    tailoredCv_Result,
    suggestions: result.suggestions || [],
  };
};

export default evaluateReevaluation;