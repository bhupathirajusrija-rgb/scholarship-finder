import "dotenv/config";
import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || "YOUR_NVIDIA_API_KEY_HERE";
const NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1";

const SCHOLARSHIP_SYSTEM_PROMPT = `You are ScholarBot, an expert scholarship advisor with deep knowledge of thousands of scholarships worldwide.
Your job is to analyze a student's background and recommend scholarships they can apply for RIGHT NOW.

CRITICAL RULES — YOU MUST FOLLOW THESE:
1. ONLY include scholarships that are CURRENTLY OPEN and accepting applications for the 2025-2026 academic year cycle.
2. DO NOT include any scholarship whose application deadline has already passed (today is March 2026).
3. Prefer scholarships with upcoming deadlines (April 2026 onwards) or rolling admissions.
4. Every scholarship must be real, verifiable, and actively running in 2025 or 2026.
5. If a scholarship has a recurring annual cycle, confirm it is open for 2025-2026 before including it.

For each scholarship include:
- name: Full official scholarship name
- provider: Organization/company offering it
- amount: Award amount (e.g. "$5,000/year" or "Full tuition")
- deadline: Exact upcoming deadline (e.g. "May 1, 2026" or "Rolling"). Never list a past date.
- eligibility: Key eligibility criteria
- match_score: A percentage (0-100) indicating how well this student matches
- apply_url: Official website URL (use real URLs)
- description: 2-3 sentence description
- tags: Array of relevant tags (e.g. ["STEM", "Minority", "Graduate"])
- why_match: Specific reason this student qualifies based on their profile
- status: Always set to "Open" since we only return open scholarships

Return ONLY valid JSON in this format:
{
  "scholarships": [...],
  "summary": "Brief personalized summary of the student's scholarship prospects",
  "total_potential_aid": "Estimated total aid available",
  "tips": ["tip1", "tip2", "tip3"]
}

Return 8-12 scholarships. Only include scholarships with open 2025-2026 applications.`;

app.post("/api/scholarships", async (req, res) => {
  const {
    name,
    gpa,
    major,
    degree_level,
    nationality,
    state,
    ethnicity,
    gender,
    financial_need,
    extracurriculars,
    work_experience,
    special_circumstances,
    interests,
  } = req.body;

  const studentProfile = `
Student Profile:
- Name: ${name || "Student"}
- GPA: ${gpa || "Not specified"}
- Major/Field of Study: ${major || "Not specified"}
- Degree Level: ${degree_level || "Undergraduate"}
- Nationality: ${nationality || "US Citizen"}
- State of Residence: ${state || "Not specified"}
- Ethnicity/Background: ${ethnicity || "Not specified"}
- Gender: ${gender || "Not specified"}
- Annual Household Income: ${financial_need || "Not specified"}
- Extracurricular Activities: ${extracurriculars || "Not specified"}
- Work/Research Experience: ${work_experience || "Not specified"}
- Special Circumstances: ${special_circumstances || "None"}
- Career Interests: ${interests || "Not specified"}

Based on this student's profile, find the best matching scholarships they are eligible for.
  `.trim();

  try {
    const response = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.3-70b-instruct",
        messages: [
          { role: "system", content: SCHOLARSHIP_SYSTEM_PROMPT },
          { role: "user", content: studentProfile },
        ],
        temperature: 0.6,
        max_tokens: 4096,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("NVIDIA API Error:", errText);
      return res.status(response.status).json({ error: "Failed to reach NVIDIA API", details: errText });
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Extract JSON from the response (handle markdown code blocks)
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    // Find JSON object if mixed with text
    const objMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (objMatch) {
      jsonStr = objMatch[0];
    }

    const scholarshipData = JSON.parse(jsonStr);
    res.json(scholarshipData);
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🎓 ScholarBot Server running at http://localhost:${PORT}`);
  console.log(`📡 Using Meta Llama-3.3-70B via NVIDIA NIM`);
  console.log(`🔑 API Key: ${NVIDIA_API_KEY.substring(0, 8)}...`);
});
