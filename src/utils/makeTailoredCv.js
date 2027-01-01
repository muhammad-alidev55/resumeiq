import tailoredCVPrompt from "../prompts/tailoredCV.prompt.js";
import { llmCall } from "../services/llm.service.js";


const makeTailoredCv = async (extractedText, jobDescription, answers) => {

  const prompt = tailoredCVPrompt(extractedText, jobDescription, answers);
  const llmResponse = await llmCall(prompt);
  const tailoredCv_Result = await JSON.parse(llmResponse);

  return tailoredCv_Result;
};

export default makeTailoredCv;
