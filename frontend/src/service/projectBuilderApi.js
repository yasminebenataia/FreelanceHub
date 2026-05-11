// src/services/projectBuilderApi.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

/**
 * Génère un projet structuré via l'IA (Groq)
 * @param {Object} params - Paramètres du projet
 * @returns {Promise<Object>} - Projet généré avec title, fullDescription, technologies, duration, requiredSkills
 */
export async function generateProjectWithAI({ projectType, description, budget, deadline, level }) {
  const token = localStorage.getItem('token');

  const response = await fetch(`${API_URL}/api/project-builder/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      projectType,    // ex: "Développement Web", "Mobile App", "Data Science"
      description,    // description brute du besoin client
      budget,         // ex: "5000" (en DT)
      deadline,       // ex: "2 semaines", "3 mois"
      level           // ex: "Junior", "Intermédiaire", "Expert"
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erreur lors de la génération du projet');
  }

  return response.json(); // {title, fullDescription, technologies, duration, requiredSkills}
}