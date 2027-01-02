
import puppeteer from "puppeteer";
import cvTemplate from "../templates/cvTemplate.js";

const generatePdf = async (tailoredCV) => {
  let browser;

  try {
    // 1. Convert tailored CV JSON into HTML
    const html = cvTemplate(tailoredCV);

    // 2. Launch headless Chrome
    browser = await puppeteer.launch({
      headless: true,
    });

    // 3. Open a new browser page
    const page = await browser.newPage();

    // 4. Load our HTML into the browser
    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    // 5. Convert HTML into PDF
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    return pdfBuffer;

  } catch (error) {
    throw new Error(`PDF generation failed: ${error.message}`);

  } finally {
    // 6. Close Chrome after PDF generation
    if (browser) {
      await browser.close();
    }
  }
};

export default generatePdf;
