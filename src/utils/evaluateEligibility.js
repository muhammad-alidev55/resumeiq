import makeTailoredCv from "./makeTailoredCv.js";

const evaluateEligibility = async (
  result,
  extractedText,
  jobDescription,
  clarificationCount,
  allAnswers,
) => {
  const tailoredCv_Result = await makeTailoredCv(
    extractedText,
    jobDescription,
    allAnswers,
  );

  if (result.eligibility.eligible == false) {
    return {
      status: "not_eligible",
      tailoredCv_Result,
    };
  } else if (result.eligibility.eligible == true) {
    return {
      status: "eligible",
      tailoredCv_Result,
    };
  } else {
    if (clarificationCount < 2) {
      return {
        status: "needs_review",
        additionalInformationRequired: result.additionalInformationRequired,
      };
    } else {
      return {
        status: "not_eligible",
        tailoredCv_Result,
      };
    }
  }
};

export default evaluateEligibility;
