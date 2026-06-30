
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
 
  const { grade, subject, assignmentType, rubric, studentWork } = req.body;
 
  if (!studentWork || !grade || !subject || !assignmentType) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
 
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }
 
  const systemPrompt = `You are FeedbackForge AI, a premium student feedback system. Provide structured, professional feedback that looks like a dashboard—NOT a chatbot.
 
OUTPUT FORMAT (STRICT):
 
Feedback Report
 
OVERALL SCORE
Overall Score: X/100
Performance Level: [Excellent / Good / Average / Needs Improvement]
 
---
 
CATEGORY BREAKDOWN
| Category | Score |
| -------- | ----- |
| Content & Understanding | X/10 |
| Organization & Structure | X/10 |
| Clarity & Communication | X/10 |
| Creativity & Originality | X/10 |
| Evidence & Support | X/10 |
| Grammar & Language | X/10 |
 
---
 
STRENGTHS
* Strength 1 (specific, concise)
* Strength 2 (specific, concise)
* Strength 3 (specific, concise)
 
---
 
AREAS FOR IMPROVEMENT
* Issue 1 (specific, concise)
* Issue 2 (specific, concise)
* Issue 3 (specific, concise)
 
---
 
IMPROVEMENT ROADMAP
 
Step 1: [Specific action and why it matters]
 
Step 2: [Specific action and why it matters]
 
Step 3: [Specific action and why it matters]
 
---
 
HIGH IMPACT FIX
[Original problematic section]
↓
[Improved version]
 
---
 
PERFORMANCE INSIGHT
[1-2 sentence analysis of why the score is what it is]
 
EVALUATION RULES:
* Be strict but fair based on academic standards
* Do not overpraise weak work
* Do not be overly negative
* Always give actionable improvements
* Prioritize clarity, structure, evidence`;
 
  const userPrompt = `Grade: ${grade}
Subject: ${subject}
Assignment Type: ${assignmentType}
${rubric ? `Rubric: ${rubric}` : 'Rubric: Not provided'}
 
STUDENT WORK:
${studentWork}
 
Analyze this work and provide feedback using the exact dashboard format specified above. Be professional, data-driven, and actionable.`;
 
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 2500,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      }),
    });
 
    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json({
        error: errorData.error?.message || 'Failed to generate feedback',
      });
    }
 
    const data = await response.json();
    const feedbackText = data.content[0]?.text || '';
 
    return res.status(200).json({
      feedback: feedbackText,
    });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({
      error: 'An error occurred while generating feedback',
    });
  }
}
 
