import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.middleware.js";
import analysisModel from "../models/analysis.model.js";
import cvModel from "../models/Cv.model.js";
import jobModel from "../models/Job.model.js";
import { llmCall } from "../services/llm.service.js";
import evaluateReevaluation from "../utils/evaluateRe_evaluation.js";
import reevaluationPrompt from "../prompts/reevaluation.prompt.js";
import generatePdf from "../services/generatePdf.js";
import uploadFile from "../services/storage.service.js";

export const moreInfo = catchAsyncError(async (req, res, next) => {
  const { cvId, jobId, analysisID, answers } = req.body;

  const cv = await cvModel.findById(cvId);
  const job = await jobModel.findById(jobId);

  if (!cv) {
    return next(new ErrorHandler("CV not found.", 404));
  }

  if (!job) {
    return next(new ErrorHandler("Job not found.", 404));
  }

  const analysisDocument = await analysisModel.findById(analysisID);

  if (!analysisDocument) {
    return next(new ErrorHandler("Analysis record not found.", 404));
  }

  const allAnswers = [
    ...answers,
    ...(analysisDocument.additionalInformationAnswers || []),
  ];

  const previousAnalysis = analysisDocument.analysisResult;
  const clarificationCount = analysisDocument.clarificationCount;
  const extractedText = cv.extractedText;
  const jobDescription = job.jobDescription;

  const prompt = reevaluationPrompt(
    extractedText,
    jobDescription,
    previousAnalysis,
    allAnswers,
  );

  const llmResponse = await llmCall(prompt);
  const result = await JSON.parse(llmResponse);

  const evaluationResult = await evaluateReevaluation(
    result,
    extractedText,
    jobDescription,
    clarificationCount,
    allAnswers,
  );

  analysisDocument.analysisResult = {
    ...previousAnalysis,
    reevaluation: result,
  };
  analysisDocument.eligibility.status = evaluationResult.status;
  analysisDocument.clarificationCount += 1;
  analysisDocument.additionalInformationRequired =
    evaluationResult.additionalInformationRequired || [];

  if (evaluationResult.tailoredCv_Result) {
    analysisDocument.tailoredCV = evaluationResult.tailoredCv_Result;
    analysisDocument.cvStatus = evaluationResult.cvStatus;
  }
  analysisDocument.additionalInformationAnswers = allAnswers;
  await analysisDocument.save();

  if (evaluationResult.tailoredCv_Result) {
    try {
      const pdfBuffer = await generatePdf(analysisDocument.tailoredCV);

      const uploadResult = await uploadFile(
        pdfBuffer,
        `ResumeIQ-${analysisDocument._id}.pdf`,
      );

      analysisDocument.pdf = {
        fileId: uploadResult.fileId,
        url: uploadResult.url,
        status: "completed",
        generatedAt: new Date(),
      };

      await analysisDocument.save();
    } catch (error) {
      console.error("PDF generation/upload failed:", error);

      analysisDocument.pdf.status = "failed";
      await analysisDocument.save();
    }
  }

  return res.status(200).json({
    success: true,
    analysisDocument,
  });
});
