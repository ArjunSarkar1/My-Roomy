'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseClient } from '@/lib/supabase'
import { HomeIcon, UserIcon, CogIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

interface ProfileData {
  bio: string
  date_of_birth: string
  gender: string
  pronouns: string
  nationality: string
  languages: string[]
  faculty: string
  major: string
  year: number
  preferences: {
    budget_min: number
    budget_max: number
    desired_move_in_date: string
    lease_length: number
    smoking: boolean
    drinking: string
    pets_allowed: string
    cleanliness: number
    sleep_schedule: string
    study_schedule: string
    guest_policy: string
    parking_needed: boolean
    number_of_roommates_desired: number
    furnished: boolean
    accessibility_needs: string[]
  }
}

export default function ProfileSetupPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [profileData, setProfileData] = useState<ProfileData>({
    bio: '',
    date_of_birth: '',
    gender: '',
    pronouns: '',
    nationality: '',
    languages: [],
    faculty: '',
    major: '',
    year: 1,
    preferences: {
      budget_min: 500,
      budget_max: 1200,
      desired_move_in_date: '',
      lease_length: 12,
      smoking: false,
      drinking: 'never',
      pets_allowed: 'no',
      cleanliness: 3,
      sleep_schedule: 'normal',
      study_schedule: 'flexible',
      guest_policy: 'occasional',
      parking_needed: false,
      number_of_roommates_desired: 1,
      furnished: true,
      accessibility_needs: []
    }
  })

  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/login')
      return
    }
    setUser(user)
  }

  const handleInputChange = (field: string, value: any) => {
    if (field.startsWith('preferences.')) {
      const prefField = field.replace('preferences.', '')
      setProfileData(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          [prefField]: value
        }
      }))
    } else {
      setProfileData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const handleLanguageToggle = (language: string) => {
    setProfileData(prev => ({
      ...prev,
      languages: prev.languages.includes(language)
        ? prev.languages.filter(l => l !== language)
        : [...prev.languages, language]
    }))
  }

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleSubmit = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('users')
        .update({
          bio: profileData.bio,
          date_of_birth: profileData.date_of_birth,
          gender: profileData.gender,
          pronouns: profileData.pronouns,
          nationality: profileData.nationality,
          languages: profileData.languages,
          faculty: profileData.faculty,
          major: profileData.major,
          year: profileData.year,
          preferences: profileData.preferences,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (error) {
        console.error('Error updating profile:', error)
        return
      }

      router.push('/dashboard')
    } catch (error) {
      console.error('Error saving profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const commonLanguages = ['English', 'French', 'Spanish', 'Mandarin', 'Hindi', 'Arabic', 'Portuguese', 'Russian', 'Japanese', 'German', 'Other']
  const faculties = [
    'Faculty of Arts',
    'Faculty of Science',
    'Faculty of Engineering',
    'Faculty of Business',
    'Faculty of Medicine',
    'Faculty of Law',
    'Faculty of Education',
    'Faculty of Social Work',
    'Faculty of Nursing',
    'Faculty of Agriculture'
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <HomeIcon className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-2xl font-bold text-gray-900">Complete Your Profile</h1>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-center mb-4">
            {[1, 2, 3, 4].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNum ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {step > stepNum ? <CheckCircleIcon className="w-6 h-6" /> : stepNum}
                </div>
                {stepNum < 4 && (
                  <div className={`w-20 h-2 mx-3 rounded-full ${step > stepNum ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                )}
              </div>
            ))}
          </div>
          <div className="text-center text-sm text-gray-600">
            Step {step} of 4: {
              step === 1 ? 'Basic Information' :
              step === 2 ? 'Academic Details' :
              step === 3 ? 'Housing Preferences' :
              'Lifestyle Preferences'
            }
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* Step 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Tell us about yourself</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="Tell potential roommates about yourself, your interests, and what you're looking for..."
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.date_of_birth}
                    onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non-binary">Non-binary</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pronouns
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    placeholder="e.g., he/him, she/her, they/them"
                    value={profileData.pronouns}
                    onChange={(e) => handleInputChange('pronouns', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nationality
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    placeholder="e.g., Canadian, International"
                    value={profileData.nationality}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Languages Spoken
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {commonLanguages.map((language) => (
                    <label key={language} className="flex items-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={profileData.languages.includes(language)}
                        onChange={() => handleLanguageToggle(language)}
                      />
                      <span className="ml-2 text-sm text-gray-900">{language}</span>
                    </label>
                  ))}
                </div>
                {profileData.languages.includes('Other') && (
                  <div className="mt-3">
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="Please specify other language(s)"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Academic Details */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Academic Information</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Faculty
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={profileData.faculty}
                  onChange={(e) => handleInputChange('faculty', e.target.value)}
                >
                  <option value="">Select your faculty</option>
                  {faculties.map((faculty) => (
                    <option key={faculty} value={faculty}>{faculty}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Major/Program
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="e.g., Computer Science, Psychology, Engineering"
                  value={profileData.major}
                  onChange={(e) => handleInputChange('major', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year of Study
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  value={profileData.year}
                  onChange={(e) => handleInputChange('year', parseInt(e.target.value))}
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                  <option value={5}>5th Year+</option>
                  <option value={6}>Graduate Student</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 3: Housing Preferences */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Housing Preferences</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Budget Range (CAD/month)
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="Min"
                      value={profileData.preferences.budget_min}
                      onChange={(e) => handleInputChange('preferences.budget_min', parseInt(e.target.value))}
                    />
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="Max"
                      value={profileData.preferences.budget_max}
                      onChange={(e) => handleInputChange('preferences.budget_max', parseInt(e.target.value))}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Desired Move-in Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.preferences.desired_move_in_date}
                    onChange={(e) => handleInputChange('preferences.desired_move_in_date', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lease Length (months)
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.preferences.lease_length}
                    onChange={(e) => handleInputChange('preferences.lease_length', parseInt(e.target.value))}
                  >
                    <option value={4}>4 months</option>
                    <option value={8}>8 months</option>
                    <option value={12}>12 months</option>
                    <option value={24}>24 months</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Roommates Desired
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.preferences.number_of_roommates_desired}
                    onChange={(e) => handleInputChange('preferences.number_of_roommates_desired', parseInt(e.target.value))}
                  >
                    <option value={0}>Live alone</option>
                    <option value={1}>1 roommate</option>
                    <option value={2}>2 roommates</option>
                    <option value={3}>3+ roommates</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={profileData.preferences.furnished}
                    onChange={(e) => handleInputChange('preferences.furnished', e.target.checked)}
                  />
                  <label className="ml-2 text-sm text-gray-700">Prefer furnished</label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={profileData.preferences.parking_needed}
                    onChange={(e) => handleInputChange('preferences.parking_needed', e.target.checked)}
                  />
                  <label className="ml-2 text-sm text-gray-700">Need parking</label>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Lifestyle Preferences */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Lifestyle Preferences</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Smoking
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="smoking"
                        className="text-blue-600 focus:ring-blue-500"
                        checked={!profileData.preferences.smoking}
                        onChange={() => handleInputChange('preferences.smoking', false)}
                      />
                      <span className="ml-2 text-sm text-gray-700">Non-smoker</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="smoking"
                        className="text-blue-600 focus:ring-blue-500"
                        checked={profileData.preferences.smoking}
                        onChange={() => handleInputChange('preferences.smoking', true)}
                      />
                      <span className="ml-2 text-sm text-gray-700">Smoker</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Drinking
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.preferences.drinking}
                    onChange={(e) => handleInputChange('preferences.drinking', e.target.value)}
                  >
                    <option value="never">Never</option>
                    <option value="rarely">Rarely</option>
                    <option value="occasionally">Occasionally</option>
                    <option value="regularly">Regularly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pets
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.preferences.pets_allowed}
                    onChange={(e) => handleInputChange('preferences.pets_allowed', e.target.value)}
                  >
                    <option value="no">No pets</option>
                    <option value="small">Small pets only</option>
                    <option value="any">Any pets welcome</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cleanliness Level (1-5)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    className="w-full"
                    value={profileData.preferences.cleanliness}
                    onChange={(e) => handleInputChange('preferences.cleanliness', parseInt(e.target.value))}
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Relaxed</span>
                    <span>Very Clean</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sleep Schedule
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.preferences.sleep_schedule}
                    onChange={(e) => handleInputChange('preferences.sleep_schedule', e.target.value)}
                  >
                    <option value="early">Early bird (sleep before 10pm)</option>
                    <option value="normal">Normal (10pm - 12am)</option>
                    <option value="late">Night owl (after 12am)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Guest Policy
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    value={profileData.preferences.guest_policy}
                    onChange={(e) => handleInputChange('preferences.guest_policy', e.target.value)}
                  >
                    <option value="no-guests">No guests</option>
                    <option value="occasional">Occasional guests</option>
                    <option value="frequent">Frequent guests welcome</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t border-gray-200">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Back
            </button>
            
            {step < 4 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : 'Complete Profile'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
