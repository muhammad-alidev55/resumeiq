import "dotenv/config";
import uploadFile from "./src/services/storage.service.js";
import fs from "node:fs";
import generatePdf from "./src/services/generatePdf.js";

const testCV = {
  success: true,
  targetJobTitle: "MERN Stack Developer Intern",

  contactInformation: {
    fullName: "MUHAMMAD ALI",
    email: "muhammadalidev55@gmail.com",
    phone: "03079236407",
    location: "Lahore, Pakistan",
    linkedin: "linkedin.com/in/muhammad-alidev",
    github: "github.com/muhammad-alidev55",
    portfolio: "",
  },

  professionalSummary:
    "Motivated Computer Science undergraduate with a strong foundation in frontend development and basic MERN stack knowledge.",

  skills: [
    {
      category: "Frontend",
      items: ["React.js", "JavaScript", "HTML5", "CSS3"],
    },
    {
      category: "Backend",
      items: ["Node.js", "Express.js", "MongoDB"],
    },
  ],

  projects: [
    {
      projectName: "Myntra Clone",
      technologies: ["React", "Redux"],
      description: [
        "Built a frontend e-commerce application.",
        "Implemented product listing and cart functionality.",
      ],
      projectLink: "",
    },
  ],

  workExperience: [],

  education: [
    {
      degree: "Bachelor of Computer Science",
      institution: "University of Punjab",
      duration: "7th Semester",
      grade: "CGPA: 3.65",
    },
  ],

  certifications: [],
};

const runTest = async () => {
  // Generate PDF
  const pdfBuffer = await generatePdf(testCV);

  // Upload generated PDF to ImageKit
  const uploadResult = await uploadFile(
    pdfBuffer,
    `test-cv-${Date.now()}.pdf`
  );

  console.log("Complete ImageKit response:", uploadResult);
  console.log("PDF uploaded successfully!");
  console.log("File ID:", uploadResult.fileId);
  console.log("PDF URL:", uploadResult.url);

  // Save a local copy for testing
  fs.writeFileSync("test-cv.pdf", pdfBuffer);
};

runTest();
