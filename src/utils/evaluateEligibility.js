import makeTailoredCv from "./makeTailoredCv.js";

const evaluateEligibility = async (
  result,
  extractedText,
  jobDescription,
  clarificationCount,
  allAnswers,
) => {
  if (result.eligibility.eligible === null && clarificationCount < 2) {
    return {
      status: "needs_review",
      additionalInformationRequired: result.additionalInformationRequired,
    };
  }

  const tailoredCv_Result = await makeTailoredCv(
    extractedText,
    jobDescription,
    allAnswers,
  );

  if (result.eligibility.eligible == false || result.eligibility.eligible === null) {
    return {
      status: "not_eligible",
      tailoredCv_Result,
    };
  }
  return {
    status: "eligible",
    tailoredCv_Result,
  };
};

export default evaluateEligibility;
