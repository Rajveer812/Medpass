const { GoogleGenerativeAI } = require("@google/generative-ai");

async function checkModels() {
  try {
    console.log("Fetching available models for this API key...");
    
    // Instead of using the SDK to generate content, we fetch the REST endpoint directly to list models
    const apiKey = "AIzaSyCRzwAPzoyVqW0-62SOngn4WmcrdWKWYtE";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    
    if (data.error) {
      console.error("API Key Error:", data.error.message);
      return;
    }

    const generateContentModels = data.models
      .filter(m => m.supportedGenerationMethods.includes("generateContent"))
      .map(m => m.name);
      
    console.log("\nModels available for generation:");
    console.log(generateContentModels);
    
  } catch (err) {
    console.error("Failed:", err.message);
  }
}

checkModels();
