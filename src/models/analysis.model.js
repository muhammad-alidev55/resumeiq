import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    cvId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "userCV",
      required: true,
    },

    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "jobPost",
      required: true,
    },

    analysisResult: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    eligibility: {
      status: {
        type: String,
        enum: ["eligible", "not_eligible", "needs_review"],
        default: "needs_review",
      },
    },

    cvStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },

    additionalInformationRequired: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },

    additionalInformationAnswers: [
      {
        question: {
          type: String,
        },
        answer: {
          type: String,
        },
      },
    ],

    clarificationCount: {
      type: Number,
      default: 0,
    },

    tailoredCV: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    pdf: {
      fileId: {
        type: String,
        default: null,
      },
      url: {
        type: String,
        default: null,
      },
      status: {
        type: String,
        enum: ["pending", "generating", "completed", "failed"],
        default: "pending",
      },

      generationStartedAt: {
        type: Date,
        default: null,
      },
      generatedAt: {
        type: Date,
        default: null,
      },
    },
  },
  { timestamps: true },
);

const analysisModel = mongoose.model("analysis", analysisSchema);

export default analysisModel;
