const API_BASE = import.meta.env.VITE_APP_API

const GENERATED_KEY = "generated_assessment"

// Keep the quiz the user previewed, so "Take this assessment" opens that exact quiz.
export function saveGeneratedAssessment(data) {
  sessionStorage.setItem(GENERATED_KEY, JSON.stringify(data))
}

// AI answers sometimes come back as "B" or "B) text"; map them to the real option.
function resolveCorrectAnswer(answer, options = []) {
  const clean = (text) => String(text ?? "").trim().replace(/^(option\s+)?[A-Da-d][).:]\s*/i, "").toLowerCase()
  const exact = options.find((option) => option === answer) ?? options.find((option) => clean(option) === clean(answer))
  if (exact !== undefined) return exact
  const letter = String(answer ?? "").trim().match(/^(?:option\s+)?([A-D])\b/i)
  return letter ? options[letter[1].toUpperCase().charCodeAt(0) - 65] ?? answer : answer
}

// The API uses snake_case and has no question ids; the exam page needs both.
function toExam(data) {
  return {
    skillsAssessed: data.skills_assessed || [],
    questions: (data.questions || []).map((q, index) => ({
      ...q,
      id: index + 1,
      correctAnswer: resolveCorrectAnswer(q.correct_answer, q.options),
      sampleAnswer: q.sample_answer || "",
      keyPoints: q.key_points || [],
    })),
  }
}

export async function fetchAssessment(skills) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(GENERATED_KEY) || "null")
    if (saved && (saved.skills_assessed || []).join() === skills.join()) return toExam(saved)

    const queryParams = skills.map((skill) => `skills=${encodeURIComponent(skill)}`).join("&")
    const response = await fetch(`${API_BASE}/api/jobseeker/generate-assessment?${queryParams}`, {
      method: "GET",
      headers: {
        accept: "application/json",
      },
      credentials: "include",
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return toExam(data)
  } catch (error) {
    console.error("Error fetching assessment:", error)
    throw error
  }
}

export async function fetchReactUITask(request) {
  try {
    const response = await fetch(`${API_BASE}/api/jobseeker/react-ui-task`, {
      method: "POST",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error("Error fetching React UI task:", error)
    throw error
  }
}
