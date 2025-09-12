'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createSupabaseClient } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { 
  HomeIcon, 
  UserIcon, 
  PencilIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  MapPinIcon,
  HeartIcon,
  UserGroupIcon,
  CameraIcon,
  XMarkIcon,
  CheckIcon
} from '@heroicons/react/24/outline'
import VerificationPending from '@/components/VerificationPending'

interface UserProfile {
  id: string
  email: string
  full_name: string
  role: 'student' | 'admin' | 'landlord'
  university_verified: boolean
  student_id?: string
  date_of_birth?: string
  age?: number
  gender?: string
  pronouns?: string
  nationality?: string
  languages?: string[]
  faculty?: string
  major?: string
  year?: number
  profile_photo?: string
  background_photo?: string
  selfie_for_verification?: string
  bio?: string
  preferences?: {
    budget_min?: number
    budget_max?: number
    desired_move_in_date?: string
    lease_length?: number
    smoking?: boolean
    drinking?: string
    pets_allowed?: string
    cleanliness?: number
    sleep_schedule?: string
    study_schedule?: string
    guest_policy?: string
    parking_needed?: boolean
    number_of_roommates_desired?: number
    furnished?: boolean
    accessibility_needs?: string[]
  }
  lifestyle_tags?: string[]
  verification_badges?: string[]
  verification_status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploadingProfilePhoto, setUploadingProfilePhoto] = useState(false)
  const [uploadingBackgroundPhoto, setUploadingBackgroundPhoto] = useState(false)
  const { user } = useAuth()
  const router = useRouter()
  const supabase = createSupabaseClient()

  const fetchProfile = useCallback(async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        setError('Failed to load profile')
        return
      }

      setProfile(data)
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }, [user, supabase])

  const handleEditClick = () => {
    setIsEditing(true)
    setEditedProfile(profile)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditedProfile(null)
  }

  const handleSaveProfile = async () => {
    if (!editedProfile || !user) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: editedProfile.full_name,
          bio: editedProfile.bio,
          date_of_birth: editedProfile.date_of_birth,
          gender: editedProfile.gender,
          pronouns: editedProfile.pronouns,
          nationality: editedProfile.nationality,
          languages: editedProfile.languages,
          faculty: editedProfile.faculty,
          major: editedProfile.major,
          year: editedProfile.year,
          preferences: editedProfile.preferences,
          lifestyle_tags: editedProfile.lifestyle_tags
        })
        .eq('id', user.id)

      if (error) {
        setError('Failed to update profile')
        return
      }

      setProfile(editedProfile)
      setIsEditing(false)
      setEditedProfile(null)
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  const uploadImage = async (file: File, type: 'profile' | 'background') => {
    if (!user) return null

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${type}-${Date.now()}.${fileExt}`

    try {
      const { data, error } = await supabase.storage
        .from('profile-images')
        .upload(fileName, file)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(fileName)

      return publicUrl
    } catch (error) {
      console.error('Error uploading image:', error)
      return null
    }
  }

  const handleImageUpload = async (file: File, type: 'profile' | 'background') => {
    if (type === 'profile') {
      setUploadingProfilePhoto(true)
    } else {
      setUploadingBackgroundPhoto(true)
    }

    const imageUrl = await uploadImage(file, type)
    
    if (imageUrl && user) {
      const updateField = type === 'profile' ? 'profile_photo' : 'background_photo'
      
      const { error } = await supabase
        .from('users')
        .update({ [updateField]: imageUrl })
        .eq('id', user.id)

      if (!error) {
        setProfile(prev => prev ? { ...prev, [updateField]: imageUrl } : null)
      }
    }

    if (type === 'profile') {
      setUploadingProfilePhoto(false)
    } else {
      setUploadingBackgroundPhoto(false)
    }
  }

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchProfile()
  }, [user, router, fetchProfile])

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  }

  const getVerificationBadge = (status: string, universityVerified: boolean) => {
    if (universityVerified) {
      return (
        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          <ShieldCheckIcon className="w-4 h-4 mr-1" />
          University Verified
        </div>
      )
    }
    
    switch (status) {
      case 'approved':
        return (
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-4 h-4 mr-1" />
            Verified Student
          </div>
        )
      case 'pending':
        return (
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
            Verification Pending
          </div>
        )
      case 'rejected':
        return (
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <ExclamationTriangleIcon className="w-4 h-4 mr-1" />
            Verification Failed
          </div>
        )
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-500" />
          <h1 className="mt-4 text-xl font-semibold text-gray-900">Error Loading Profile</h1>
          <p className="mt-2 text-gray-600">{error}</p>
          <Link
            href="/dashboard"
            className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center">
                <HomeIcon className="h-8 w-8 text-blue-600 mr-3" />
                <h1 className="text-2xl font-bold text-gray-900">My Roomy</h1>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Dashboard
              </Link>
              <Link
                href="/profile/setup"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Edit Profile
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Verification Status */}
        {profile.verification_status === 'pending' && (
          <div className="mb-8">
            <VerificationPending 
              userEmail={profile.email} 
              verificationStatus={profile.verification_status} 
            />
          </div>
        )}

        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-8">
          <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 h-32 group">
            {profile.background_photo && (
              <Image
                src={profile.background_photo}
                alt="Background"
                fill
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/50 to-purple-600/50"></div>
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <label className="cursor-pointer bg-black/50 rounded-full p-3 hover:bg-black/70 transition-colors">
                <CameraIcon className="w-6 h-6 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleImageUpload(file, 'background')
                  }}
                />
              </label>
            </div>
            {uploadingBackgroundPhoto && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              </div>
            )}
          </div>
          <div className="px-6 py-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <div className="relative -mt-16 group">
                  <div className="w-24 h-24 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                    {profile.profile_photo ? (
                      <Image
                        src={profile.profile_photo}
                        alt={profile.full_name}
                        width={80}
                        height={80}
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    ) : (
                      <UserIcon className="w-12 h-12 text-gray-400" />
                    )}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                    <label className="cursor-pointer bg-black/50 rounded-full p-2 hover:bg-black/70 transition-colors">
                      <CameraIcon className="w-4 h-4 text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handleImageUpload(file, 'profile')
                        }}
                      />
                    </label>
                  </div>
                  {uploadingProfilePhoto && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    </div>
                  )}
                </div>
                <div className="ml-6">
                  <h1 className="text-2xl font-bold text-gray-900">{profile.full_name}</h1>
                  <p className="text-gray-600">{profile.email}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {getVerificationBadge(profile.verification_status, profile.university_verified)}
                    {profile.role !== 'student' && (
                      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleCancelEdit}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <XMarkIcon className="w-4 h-4 mr-2" />
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {saving ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <CheckIcon className="w-4 h-4 mr-2" />
                      )}
                      Save
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleEditClick}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <PencilIcon className="w-4 h-4 mr-2" />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
              {isEditing ? (
                <textarea
                  value={editedProfile?.bio || ''}
                  onChange={(e) => setEditedProfile(prev => prev ? { ...prev, bio: e.target.value } : null)}
                  placeholder="Tell others about yourself..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  rows={4}
                />
              ) : (
                <>
                  {profile.bio ? (
                    <p className="text-gray-700 leading-relaxed">{profile.bio}</p>
                  ) : (
                    <p className="text-gray-500 italic">No bio added yet.</p>
                  )}
                </>
              )}
            </div>

            {/* Academic Information */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Academic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Faculty</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile?.faculty || ''}
                      onChange={(e) => setEditedProfile(prev => prev ? { ...prev, faculty: e.target.value } : null)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="Enter your faculty"
                    />
                  ) : (
                    <p className="mt-1 text-gray-900">{profile.faculty || 'Not specified'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Major</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile?.major || ''}
                      onChange={(e) => setEditedProfile(prev => prev ? { ...prev, major: e.target.value } : null)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="Enter your major"
                    />
                  ) : (
                    <p className="mt-1 text-gray-900">{profile.major || 'Not specified'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Year of Study</label>
                  {isEditing ? (
                    <select
                      value={editedProfile?.year || ''}
                      onChange={(e) => setEditedProfile(prev => prev ? { ...prev, year: parseInt(e.target.value) || undefined } : null)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    >
                      <option value="">Select year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                      <option value="5">5th Year</option>
                      <option value="6">Graduate</option>
                    </select>
                  ) : (
                    <p className="mt-1 text-gray-900">
                      {profile.year ? `${profile.year}${profile.year === 1 ? 'st' : profile.year === 2 ? 'nd' : profile.year === 3 ? 'rd' : 'th'} Year` : 'Not specified'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Housing Preferences */}
            {(profile.preferences || isEditing) && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Housing Preferences</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Budget Min (CAD/month)</label>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedProfile?.preferences?.budget_min || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            budget_min: parseInt(e.target.value) || 0 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        placeholder="Minimum budget"
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">${profile.preferences?.budget_min || 0}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Budget Max (CAD/month)</label>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedProfile?.preferences?.budget_max || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            budget_max: parseInt(e.target.value) || 0 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        placeholder="Maximum budget"
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">${profile.preferences?.budget_max || 0}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Lease Length (months)</label>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedProfile?.preferences?.lease_length || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            lease_length: parseInt(e.target.value) || 0 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        placeholder="Lease length in months"
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">{profile.preferences?.lease_length || 0} months</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Roommates Desired</label>
                    {isEditing ? (
                      <select
                        value={editedProfile?.preferences?.number_of_roommates_desired || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            number_of_roommates_desired: parseInt(e.target.value) || 0 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      >
                        <option value="0">Live alone</option>
                        <option value="1">1 roommate</option>
                        <option value="2">2 roommates</option>
                        <option value="3">3 roommates</option>
                        <option value="4">4+ roommates</option>
                      </select>
                    ) : (
                      <p className="mt-1 text-gray-900">
                        {profile.preferences?.number_of_roommates_desired === 0 ? 'Live alone' : 
                         `${profile.preferences?.number_of_roommates_desired || 0} roommate${(profile.preferences?.number_of_roommates_desired || 0) > 1 ? 's' : ''}`}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Move-in Date</label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={editedProfile?.preferences?.desired_move_in_date || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            desired_move_in_date: e.target.value 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      />
                    ) : (
                      <p className="mt-1 text-gray-900">
                        {profile.preferences?.desired_move_in_date ? 
                          new Date(profile.preferences.desired_move_in_date).toLocaleDateString() : 
                          'Flexible'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {profile.preferences?.furnished && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Prefers Furnished
                    </span>
                  )}
                  {profile.preferences?.parking_needed && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Needs Parking
                    </span>
                  )}
                  {!profile.preferences?.smoking && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      Non-smoker
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Personal Details */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Details</h3>
              <div className="space-y-3">
                {profile.student_id && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Student ID</label>
                    <p className="mt-1 text-gray-900">{profile.student_id}</p>
                  </div>
                )}
                {(profile.age || profile.date_of_birth) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Age</label>
                    <p className="mt-1 text-gray-900">
                      {profile.age || (profile.date_of_birth && calculateAge(profile.date_of_birth))} years old
                    </p>
                  </div>
                )}
                {profile.gender && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Gender</label>
                    <p className="mt-1 text-gray-900 capitalize">{profile.gender}</p>
                  </div>
                )}
                {profile.pronouns && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Pronouns</label>
                    <p className="mt-1 text-gray-900">{profile.pronouns}</p>
                  </div>
                )}
                {profile.nationality && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Nationality</label>
                    <p className="mt-1 text-gray-900">{profile.nationality}</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-500">Member Since</label>
                  <p className="mt-1 text-gray-900">
                    {new Date(profile.created_at).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Languages */}
            {((profile.languages && profile.languages.length > 0) || isEditing) && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Languages</h3>
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editedProfile?.languages?.join(', ') || ''}
                      onChange={(e) => setEditedProfile(prev => prev ? { 
                        ...prev, 
                        languages: e.target.value.split(',').map(lang => lang.trim()).filter(lang => lang) 
                      } : null)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="Enter languages separated by commas (e.g., English, French, Spanish)"
                    />
                    <p className="text-sm text-gray-500">Separate multiple languages with commas</p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile.languages?.map((language, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                      >
                        {language}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Lifestyle */}
            {(profile.preferences || isEditing) && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Lifestyle</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Sleep Schedule</label>
                    {isEditing ? (
                      <select
                        value={editedProfile?.preferences?.sleep_schedule || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            sleep_schedule: e.target.value 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      >
                        <option value="">Select sleep schedule</option>
                        <option value="early-bird">Early Bird</option>
                        <option value="night-owl">Night Owl</option>
                        <option value="flexible">Flexible</option>
                      </select>
                    ) : (
                      <p className="mt-1 text-gray-900 capitalize">
                        {profile.preferences?.sleep_schedule?.replace('-', ' ') || 'Not specified'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Drinking</label>
                    {isEditing ? (
                      <select
                        value={editedProfile?.preferences?.drinking || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            drinking: e.target.value 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      >
                        <option value="">Select drinking preference</option>
                        <option value="never">Never</option>
                        <option value="rarely">Rarely</option>
                        <option value="socially">Socially</option>
                        <option value="regularly">Regularly</option>
                      </select>
                    ) : (
                      <p className="mt-1 text-gray-900 capitalize">{profile.preferences?.drinking || 'Not specified'}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Pets</label>
                    {isEditing ? (
                      <select
                        value={editedProfile?.preferences?.pets_allowed || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            pets_allowed: e.target.value 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      >
                        <option value="">Select pet preference</option>
                        <option value="no-pets">No Pets</option>
                        <option value="cats-only">Cats Only</option>
                        <option value="dogs-only">Dogs Only</option>
                        <option value="all-pets">All Pets Welcome</option>
                      </select>
                    ) : (
                      <p className="mt-1 text-gray-900 capitalize">
                        {profile.preferences?.pets_allowed?.replace('-', ' ') || 'Not specified'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Cleanliness (1-5 scale)</label>
                    {isEditing ? (
                      <select
                        value={editedProfile?.preferences?.cleanliness || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            cleanliness: parseInt(e.target.value) || undefined 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      >
                        <option value="">Select cleanliness level</option>
                        <option value="1">1 - Very Messy</option>
                        <option value="2">2 - Somewhat Messy</option>
                        <option value="3">3 - Average</option>
                        <option value="4">4 - Clean</option>
                        <option value="5">5 - Very Clean</option>
                      </select>
                    ) : (
                      <p className="mt-1 text-gray-900">
                        {profile.preferences?.cleanliness ? `${profile.preferences.cleanliness}/5` : 'Not specified'}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Guest Policy</label>
                    {isEditing ? (
                      <select
                        value={editedProfile?.preferences?.guest_policy || ''}
                        onChange={(e) => setEditedProfile(prev => prev ? { 
                          ...prev, 
                          preferences: { 
                            ...prev.preferences, 
                            guest_policy: e.target.value 
                          } 
                        } : null)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      >
                        <option value="">Select guest policy</option>
                        <option value="no-guests">No Guests</option>
                        <option value="ask-first">Ask First</option>
                        <option value="anytime">Anytime</option>
                        <option value="weekends-only">Weekends Only</option>
                      </select>
                    ) : (
                      <p className="mt-1 text-gray-900 capitalize">
                        {profile.preferences?.guest_policy?.replace('-', ' ') || 'Not specified'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  href="/roommates"
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <UserGroupIcon className="w-5 h-5 mr-3 text-gray-400" />
                  Find Roommates
                </Link>
                <Link
                  href="/listings"
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <MapPinIcon className="w-5 h-5 mr-3 text-gray-400" />
                  Browse Housing
                </Link>
                <Link
                  href="/saved"
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                >
                  <HeartIcon className="w-5 h-5 mr-3 text-gray-400" />
                  Saved Items
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
