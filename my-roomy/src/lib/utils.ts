import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatCurrency(amount: number, currency: string = 'CAD'): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function calculateAge(birthDate: string): number {
  const today = new Date()
  const birth = new Date(birthDate)
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  
  return age
}

export function calculateCompatibilityScore(userA: { preferences?: Record<string, unknown> }, userB: { preferences?: Record<string, unknown> }): number {
  if (!userA.preferences || !userB.preferences) return 0

  let score = 0
  let totalFactors = 0

  // Budget compatibility (30% weight)
  const budgetMaxA = typeof userA.preferences.budget_max === 'number' ? userA.preferences.budget_max : 0
  const budgetMaxB = typeof userB.preferences.budget_max === 'number' ? userB.preferences.budget_max : 0
  const budgetMinA = typeof userA.preferences.budget_min === 'number' ? userA.preferences.budget_min : 0
  const budgetMinB = typeof userB.preferences.budget_min === 'number' ? userB.preferences.budget_min : 0
  
  if (budgetMaxA && budgetMinB) {
    const budgetOverlap = Math.min(budgetMaxA, budgetMaxB) - Math.max(budgetMinA, budgetMinB)
    if (budgetOverlap > 0) {
      score += 0.3
    }
    totalFactors += 0.3
  }

  // Lifestyle compatibility (40% weight)
  const lifestyleFactors = [
    'smoking', 'drinking', 'pets_allowed', 'cleanliness', 
    'sleep_schedule', 'study_schedule', 'guest_policy'
  ]
  
  let lifestyleScore = 0
  let lifestyleCount = 0
  
  lifestyleFactors.forEach(factor => {
    if (userA.preferences![factor] && userB.preferences![factor]) {
      if (factor === 'cleanliness') {
        // Numeric scale - closer values = higher compatibility
        const valA = typeof userA.preferences![factor] === 'number' ? userA.preferences![factor] as number : 0
        const valB = typeof userB.preferences![factor] === 'number' ? userB.preferences![factor] as number : 0
        const diff = Math.abs(valA - valB)
        lifestyleScore += Math.max(0, 1 - (diff / 4)) // Scale 1-5, so max diff is 4
      } else {
        // Exact match for categorical preferences
        if (userA.preferences![factor] === userB.preferences![factor]) {
          lifestyleScore += 1
        }
      }
      lifestyleCount++
    }
  })
  
  if (lifestyleCount > 0) {
    score += (lifestyleScore / lifestyleCount) * 0.4
    totalFactors += 0.4
  }

  // Housing preferences (30% weight)
  const housingFactors = ['furnished', 'parking_needed', 'number_of_roommates_desired']
  let housingScore = 0
  let housingCount = 0
  
  housingFactors.forEach(factor => {
    if (userA.preferences![factor] && userB.preferences![factor]) {
      if (userA.preferences![factor] === userB.preferences![factor]) {
        housingScore += 1
      }
      housingCount++
    }
  })
  
  if (housingCount > 0) {
    score += (housingScore / housingCount) * 0.3
    totalFactors += 0.3
  }

  return totalFactors > 0 ? score / totalFactors : 0
}

export function getSharedPreferences(userA: { preferences?: Record<string, unknown> }, userB: { preferences?: Record<string, unknown> }): string[] {
  const shared: string[] = []
  
  if (!userA.preferences || !userB.preferences) return shared

  // Check for matching preferences
  const preferenceKeys = Object.keys(userA.preferences)
  
  preferenceKeys.forEach(key => {
    if (userA.preferences![key] === userB.preferences![key]) {
      shared.push(key)
    }
  })

  return shared
}
