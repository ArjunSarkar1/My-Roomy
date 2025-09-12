'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseClient } from '@/lib/supabase'
import { calculateCompatibilityScore } from '@/lib/utils'
import { 
  HomeIcon, 
  UserGroupIcon, 
  HeartIcon,
  ChatBubbleLeftRightIcon,
  AcademicCapIcon,
  MapPinIcon,
  StarIcon,
  FunnelIcon
} from '@heroicons/react/24/outline'

interface UserProfile {
  id: string
  full_name: string
  email: string
  bio: string
  age: number
  gender: string
  faculty: string
  major: string
  year: number
  profile_photo?: string
  preferences: any
  verification_status: string
}

export default function RoommatesPage() {
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [potentialRoommates, setPotentialRoommates] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    gender: '',
    faculty: '',
    year: '',
    minCompatibility: 0
  })

  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
        return
      }

      setUser(user)
      await fetchUserProfile(user.id)
      await fetchPotentialRoommates(user.id)
    } catch (error) {
      console.error('Error checking user:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching user profile:', error)
        return
      }

      setUserProfile(data)
    } catch (error) {
      console.error('Error fetching user profile:', error)
    }
  }

  const fetchPotentialRoommates = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .neq('id', userId)
        .eq('verification_status', 'approved')
        .not('preferences', 'is', null)

      if (error) {
        console.error('Error fetching potential roommates:', error)
        return
      }

      setPotentialRoommates(data || [])
    } catch (error) {
      console.error('Error fetching potential roommates:', error)
    }
  }

  const createMatch = async (targetUserId: string) => {
    if (!user) return

    try {
      // Check if match already exists
      const { data: existingMatch } = await supabase
        .from('matches')
        .select('*')
        .or(`and(user_a_id.eq.${user.id},user_b_id.eq.${targetUserId}),and(user_a_id.eq.${targetUserId},user_b_id.eq.${user.id})`)
        .single()

      if (existingMatch) {
        console.log('Match already exists')
        return
      }

      // Calculate compatibility score
      const targetUser = potentialRoommates.find(u => u.id === targetUserId)
      const compatibilityScore = userProfile && targetUser 
        ? calculateCompatibilityScore(userProfile, targetUser) 
        : 0

      const { error } = await supabase
        .from('matches')
        .insert({
          user_a_id: user.id,
          user_b_id: targetUserId,
          compatibility_score: compatibilityScore,
          status: 'pending'
        })

      if (error) {
        console.error('Error creating match:', error)
        return
      }

      // Create conversation
      const { error: conversationError } = await supabase
        .from('conversations')
        .insert({
          participants: [user.id, targetUserId]
        })

      if (conversationError) {
        console.error('Error creating conversation:', conversationError)
      }

      console.log('Match created successfully')
    } catch (error) {
      console.error('Error creating match:', error)
    }
  }

  const applyFilters = (roommates: UserProfile[]) => {
    return roommates.filter(roommate => {
      if (filters.gender && roommate.gender !== filters.gender) return false
      if (filters.faculty && roommate.faculty !== filters.faculty) return false
      if (filters.year && roommate.year !== parseInt(filters.year)) return false
      
      if (filters.minCompatibility > 0 && userProfile) {
        const compatibility = calculateCompatibilityScore(userProfile, roommate)
        if (compatibility < filters.minCompatibility / 100) return false
      }
      
      return true
    })
  }

  const getSortedRoommates = (roommates: UserProfile[]) => {
    if (!userProfile) return roommates

    return roommates
      .map(roommate => ({
        ...roommate,
        compatibilityScore: calculateCompatibilityScore(userProfile, roommate)
      }))
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
  }

  const filteredAndSortedRoommates = getSortedRoommates(applyFilters(potentialRoommates))

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!userProfile?.preferences) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center py-4">
              <Link href="/dashboard" className="flex items-center">
                <HomeIcon className="h-8 w-8 text-blue-600 mr-3" />
                <h1 className="text-2xl font-bold text-gray-900">Find Roommates</h1>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <UserGroupIcon className="h-16 w-16 text-gray-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Complete Your Profile First</h2>
          <p className="text-gray-600 mb-8">
            To find compatible roommates, you need to complete your profile and preferences.
          </p>
          <Link
            href="/profile/setup"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Complete Profile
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
                <h1 className="text-2xl font-bold text-gray-900">Find Roommates</h1>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/messages"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Messages
              </Link>
              <Link
                href="/dashboard"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Potential Roommates</h1>
            <p className="mt-2 text-gray-600">
              {filteredAndSortedRoommates.length} compatible students found
            </p>
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  value={filters.gender}
                  onChange={(e) => setFilters({...filters, gender: e.target.value})}
                >
                  <option value="">Any</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non-binary">Non-binary</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Faculty
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  value={filters.faculty}
                  onChange={(e) => setFilters({...filters, faculty: e.target.value})}
                >
                  <option value="">Any Faculty</option>
                  <option value="Faculty of Arts">Arts</option>
                  <option value="Faculty of Science">Science</option>
                  <option value="Faculty of Engineering">Engineering</option>
                  <option value="Faculty of Business">Business</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year of Study
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  value={filters.year}
                  onChange={(e) => setFilters({...filters, year: e.target.value})}
                >
                  <option value="">Any Year</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                  <option value="6">Graduate</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Min Compatibility (%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  className="w-full"
                  value={filters.minCompatibility}
                  onChange={(e) => setFilters({...filters, minCompatibility: parseInt(e.target.value)})}
                />
                <div className="text-center text-sm text-gray-500 mt-1">
                  {filters.minCompatibility}%
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Roommates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedRoommates.map((roommate: any) => (
            <div key={roommate.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              {/* Profile Photo */}
              <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-500 relative">
                {roommate.profile_photo ? (
                  <img
                    src={roommate.profile_photo}
                    alt={roommate.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-600">
                        {roommate.full_name.charAt(0)}
                      </span>
                    </div>
                  </div>
                )}
                
                {/* Compatibility Score */}
                <div className="absolute top-3 right-3 bg-white rounded-full px-3 py-1 shadow-sm">
                  <div className="flex items-center">
                    <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
                    <span className="text-sm font-medium">
                      {Math.round(roommate.compatibilityScore * 100)}%
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {roommate.full_name}
                  </h3>
                  <span className="text-sm text-gray-500">
                    {roommate.age ? `${roommate.age} years` : ''}
                  </span>
                </div>
                
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <AcademicCapIcon className="h-4 w-4 mr-1" />
                  <span>{roommate.major} • Year {roommate.year}</span>
                </div>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {roommate.bio || 'No bio available'}
                </p>
                
                {/* Compatibility Highlights */}
                {roommate.preferences && userProfile.preferences && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {roommate.preferences.smoking === userProfile.preferences.smoking && (
                        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                          {roommate.preferences.smoking ? 'Smoker' : 'Non-smoker'}
                        </span>
                      )}
                      {roommate.preferences.pets_allowed === userProfile.preferences.pets_allowed && (
                        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                          Pets: {roommate.preferences.pets_allowed}
                        </span>
                      )}
                      {Math.abs((roommate.preferences.cleanliness || 3) - (userProfile.preferences.cleanliness || 3)) <= 1 && (
                        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                          Similar cleanliness
                        </span>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => createMatch(roommate.id)}
                      className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
                    >
                      <HeartIcon className="h-4 w-4 mr-1" />
                      Connect
                    </button>
                    <button className="flex items-center px-3 py-1 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50">
                      <ChatBubbleLeftRightIcon className="h-4 w-4 mr-1" />
                      Message
                    </button>
                  </div>
                  
                  <Link
                    href={`/profile/${roommate.id}`}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredAndSortedRoommates.length === 0 && (
          <div className="text-center py-12">
            <UserGroupIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No roommates found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your filters or check back later for new users.
            </p>
            <button
              onClick={() => setFilters({ gender: '', faculty: '', year: '', minCompatibility: 0 })}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
