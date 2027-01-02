
import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.middleware.js";
import analysisModel from "../models/analysis.model.js";
import generatePdf from "../services/generatePdf.js";
import uploadFile from "../services/storage.service.js";

// Download an existing PDF from ImageKit
const getPdfFromImageKit = async (url) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to retrieve PDF from ImageKit.");
  }

  const arrayBuffer = await response.arrayBuffer();

  return Buffer.from(arrayBuffer);
};

export const downloadCV = catchAsyncError(async (req, res, next) => {
  const { analysisID } = req.params;

  const analysisDocument = await analysisModel.findById(analysisID);

  if (!analysisDocument) {
    return next(new ErrorHandler("Analysis record not found.", 404));
  }

  if (!analysisDocument.tailoredCV) {
    return next(new ErrorHandler("Tailored CV not found.", 404));
  }

  let pdfBuffer;

  // Try to retrieve an existing PDF
  if (
    analysisDocument.pdf?.status === "completed" &&
    analysisDocument.pdf?.url
  ) {
    try {
      pdfBuffer = await getPdfFromImageKit(
        analysisDocument.pdf.url
      );
    } catch (error) {
      console.error("Existing PDF download failed:", error);
    }
  }

  // Generate a PDF if an existing one is unavailable
  if (!pdfBuffer) {
    const staleTime = new Date(Date.now() - 5 * 60 * 1000);

    // Atomically claim the generation lock
    const lock = await analysisModel.findOneAndUpdate(
      {
        _id: analysisID,
        $or: [
          { "pdf.status": { $in: ["pending", "failed", "completed"] } },
          {
            "pdf.status": "generating",
            "pdf.generationStartedAt": { $lt: staleTime },
          },
          {
            "pdf.status": "generating",
            "pdf.generationStartedAt": null,
          },
        ],
      },
      {
        $set: {
          "pdf.status": "generating",
          "pdf.generationStartedAt": new Date(),
        },
      },
      { new: true }
    );

    // If another request owns the lock, wait for it
    if (!lock) {
      const deadline = Date.now() + 120000;

      while (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const latestDocument = await analysisModel.findById(analysisID);

        if (
          latestDocument?.pdf?.status === "completed" &&
          latestDocument?.pdf?.url
        ) {
          try {
            pdfBuffer = await getPdfFromImageKit(
              latestDocument.pdf.url
            );
            break;
          } catch (error) {
            console.error("Waiting request could not retrieve PDF:", error);
          }
        }

        if (latestDocument?.pdf?.status === "failed") {
          break;
        }
      }

      if (!pdfBuffer) {
        return next(
          new ErrorHandler(
            "PDF generation is already running or has failed. Please try again.",
            503
          )
        );
      }
    } else {
      // This request owns the lock, so generate the PDF
      try {
        pdfBuffer = await generatePdf(lock.tailoredCV);

        const uploadResult = await uploadFile(
          pdfBuffer,
          `ResumeIQ-${lock._id}.pdf`
        );

        lock.pdf = {
          fileId: uploadResult.fileId,
          url: uploadResult.url,
          status: "completed",
          generationStartedAt: null,
          generatedAt: new Date(),
        };

        await lock.save();

      } catch (error) {
        console.error("PDF generation/upload failed:", error);

        await analysisModel.updateOne(
          {
            _id: analysisID,
            "pdf.status": "generating",
          },
          {
            $set: {
              "pdf.status": "failed",
              "pdf.generationStartedAt": null,
            },
          }
        );

        return next(
          new ErrorHandler("Unable to generate your CV PDF.", 500)
        );
      }
    }
  }

  // Send PDF to browser
  res.setHeader("Content-Type", "application/pdf");

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="ResumeIQ-${analysisID}.pdf"`
  );

  res.setHeader("Content-Length", pdfBuffer.length);

  return res.status(200).send(pdfBuffer);
});
