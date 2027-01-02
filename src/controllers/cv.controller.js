import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import uploadFile from "../services/storage.service.js";
import { PDFParse } from "pdf-parse";
import cvModel from "../models/Cv.model.js";
import ErrorHandler from "../middlewares/error.middleware.js"

export const uploadCV = catchAsyncError(async (req, res, next) => {
  if (!req.file) {
    return next(new ErrorHandler("Pdf not uploaded. Try Again", 400));
  }

  const result = await uploadFile(req.file.buffer, req.file.originalname);

    const parser = new PDFParse({
      url: result.url,
    });

    const parserResult = await parser.getText();
    await parser.destroy();

  const uploadCVResult = await cvModel.create({
    fileUrl: result.url,
    extractedText: parserResult.text,
  });

  res.status(200).json({
    success: true,
    message: "Pdf has upload OR Extract text from it successfully.",
    uploadCVResult,
    cvId: uploadCVResult._id,
  });
});
