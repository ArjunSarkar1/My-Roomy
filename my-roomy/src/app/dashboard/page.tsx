'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseClient } from '@/lib/supabase'
import { 
  HomeIcon, 
  UserGroupIcon, 
  MapPinIcon, 
  ChatBubbleLeftRightIcon,
  PlusIcon,
  HeartIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import VerificationPending from '@/components/VerificationPending'

interface UserProfile {
  id: string
  full_name: string
  email: string
  verification_status: 'pending' | 'approved' | 'rejected'
  profile_photo?: string
  bio?: string
  preferences?: Record<string, unknown>
}

export default function DashboardPage() {
  const [, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    matches: 0,
    messages: 0,
    savedListings: 0
  })
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    checkUser()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const checkUser = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      
      if (!authUser) {
        router.push('/auth/login')
        return
      }

      setUser(authUser)

      // Get user profile
      const { data: profileData, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
        console.error('Error details:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        })
        
        // If user doesn't exist in users table, redirect to profile setup
        if (error.code === 'PGRST116' || error.message?.includes('relation "users" does not exist')) {
          console.log('Users table does not exist or user not found, redirecting to profile setup')
          router.push('/profile/setup')
          return
        }
        
        // If table doesn't exist, show helpful message
        if (error.message?.includes('relation') && error.message?.includes('does not exist')) {
          console.error('Database schema not set up. Please execute the schema.sql file in your Supabase dashboard.')
          setError('Database not configured. Please contact support.')
          return
        }
      } else {
        setProfile(profileData)
      }

      // Get user stats
      await fetchUserStats(authUser.id)
    } catch (error) {
      console.error('Error checking user:', error)
      router.push('/auth/login')
    } finally {
      setLoading(false)
    }
  }

  const fetchUserStats = async (userId: string) => {
    try {
      // Get matches count
      const { count: matchesCount } = await supabase
        .from('matches')
        .select('*', { count: 'exact', head: true })
        .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`)
        .eq('status', 'connected')

      // Get unread messages count
      const { count: messagesCount } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .neq('sender_id', userId)
        .is('read_at', null)

      // Get saved listings count
      const { count: savedCount } = await supabase
        .from('saved_listings')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)

      setStats({
        matches: matchesCount || 0,
        messages: messagesCount || 0,
        savedListings: savedCount || 0
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const needsProfileCompletion = !profile?.bio || !profile?.preferences
  const needsVerification = profile?.verification_status === 'pending'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <HomeIcon className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">My Roomy</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/profile"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Profile
              </Link>
              <button
                onClick={handleSignOut}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="mt-2 text-gray-600">
            Find your perfect roommate and housing at University of Manitoba
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8">
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mr-3 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">
                    Configuration Error
                  </h3>
                  <p className="mt-1 text-sm text-red-700">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alert Messages */}
        {(needsVerification || needsProfileCompletion) && (
          <div className="mb-8 space-y-4">
            {needsVerification && (
              <VerificationPending 
                userEmail={profile?.email} 
                verificationStatus={profile?.verification_status || 'pending'} 
              />
            )}
            
            {needsProfileCompletion && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex">
                  <ExclamationTriangleIcon className="h-5 w-5 text-blue-400 mr-3 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-800">
                      Complete Your Profile
                    </h3>
                    <p className="mt-1 text-sm text-blue-700">
                      Complete your profile to get better roommate matches and access all features.
                    </p>
                    <div className="mt-3">
                      <Link
                        href="/profile/setup"
                        className="text-sm bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700"
                      >
                        Complete Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <UserGroupIcon className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Matches</p>
                <p className="text-2xl font-bold text-gray-900">{stats.matches}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <ChatBubbleLeftRightIcon className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">New Messages</p>
                <p className="text-2xl font-bold text-gray-900">{stats.messages}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <HeartIcon className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Saved Listings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.savedListings}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link
            href="/listings"
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-center">
              <MapPinIcon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Browse Housing</h3>
              <p className="text-sm text-gray-600">Find available housing near campus</p>
            </div>
          </Link>

          <Link
            href="/roommates"
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-center">
              <UserGroupIcon className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Find Roommates</h3>
              <p className="text-sm text-gray-600">Connect with compatible students</p>
            </div>
          </Link>

          <Link
            href="/messages"
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-center">
              <ChatBubbleLeftRightIcon className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Messages</h3>
              <p className="text-sm text-gray-600">Chat with potential roommates</p>
            </div>
          </Link>

          <Link
            href="/listings/create"
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-center">
              <PlusIcon className="h-12 w-12 text-orange-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Post Listing</h3>
              <p className="text-sm text-gray-600">List your available room or space</p>
            </div>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="text-center py-8">
            <p className="text-gray-500">No recent activity to show</p>
            <p className="text-sm text-gray-400 mt-2">
              Start browsing listings or finding roommates to see activity here
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
