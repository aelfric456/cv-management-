
import { GoogleGenAI, Type } from "@google/genai";
import type { SkillCategory, MatchResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description: "The name of the skill category, e.g., 'Programming Languages', 'Soft Skills', 'Databases'."
        },
        skills: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          },
          description: "A list of skills belonging to this category."
        }
      },
      required: ['category', 'skills']
    }
  };


export const analyzeCvText = async (cvText: string): Promise<SkillCategory[]> => {
    const prompt = `
    Analyze the following CV text and extract a list of key skills. The skills should be categorized.
    Return the result as a JSON array of objects, where each object has a "category" and a "skills" array.
    Do not invent skills that are not present in the text. Group related skills into logical categories.

    CV Text:
    ---
    ${cvText}
    ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
                temperature: 0.2,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);

        // Filter out empty categories or skills
        return parsedJson.filter((category: SkillCategory) => 
            category.skills && category.skills.length > 0 && category.category.trim() !== ''
        );

    } catch (error) {
        console.error("Error analyzing CV with Gemini:", error);
        throw new Error("Failed to process the CV. Please check the content and try again.");
    }
};

const matchSchema = {
    type: Type.OBJECT,
    properties: {
        score: {
            type: Type.INTEGER,
            description: "A numerical score from 0 to 100 representing how well the CV matches the job description. 100 is a perfect match."
        },
        rationale: {
            type: Type.STRING,
            description: "A brief, one or two-sentence explanation for the score, highlighting the candidate's key strengths or weaknesses for the role."
        },
        matchingSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of key skills or requirements from the job description that are present in the CV."
        },
        missingSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of key skills or requirements from the job description that are NOT found in the CV."
        }
    },
    required: ['score', 'rationale', 'matchingSkills', 'missingSkills']
};

export const analyzeCvAgainstJobDescription = async (cvText: string, jobDescription: string): Promise<MatchResult> => {
    const prompt = `
    Analyze the following CV against the provided Job Description. Your goal is to determine how well the candidate fits the role.

    Provide a JSON object with the following structure:
    - score: An integer from 0-100.
    - rationale: A short summary of the match.
    - matchingSkills: A list of skills from the job description found in the CV.
    - missingSkills: A list of skills from the job description NOT found in the CV.

    Be strict in your analysis. Only list skills that are explicitly mentioned or can be strongly inferred.

    Job Description:
    ---
    ${jobDescription}
    ---

    CV Text:
    ---
    ${cvText}
    ---
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro", // Using a more powerful model for complex reasoning
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: matchSchema,
                temperature: 0.1,
            },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error analyzing CV against Job Description with Gemini:", error);
        throw new Error("Failed to perform the match analysis. Please check the content and try again.");
    }
};
