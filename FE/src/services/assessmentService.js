const API_BASE = import.meta.env.VITE_APP_API

export async function fetchAssessment(skills) {
  try {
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
    return data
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
