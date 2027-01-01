import * as Cheerio from "cheerio";
import ErrorHandler from "../middlewares/error.middleware.js";

export const scrapeJobDescription = async (jobPostUrl) => {
  try {
    const response = await fetch(jobPostUrl);
    if (!response.ok) {
      throw new ErrorHandler(
        `Website returned ${response.status}`,
        response.status,
      );
    }
    const html = await response.text();
    const $ = await Cheerio.load(html);
    $("script, style, nav, footer, header").remove();

    const jobDescription = $("body").text().replace(/\s+/g, " ").trim();

    if (!jobDescription) {
      throw new ErrorHandler("Job description not found.", 400);
    }

    return jobDescription;
  } catch (error) {
    console.log("Fetch job description Error: ", error);
    throw error;
  }
};
