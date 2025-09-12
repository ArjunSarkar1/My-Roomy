'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createSupabaseClient } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import { 
  HomeIcon, 
  MapPinIcon, 
  FunnelIcon,
  ViewColumnsIcon,
  MapIcon,
  HeartIcon,
  CalendarIcon,
  WifiIcon,
  TruckIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'

interface Listing {
  id: string
  title: string
  description: string
  address: string
  price: number
  currency: string
  available_from: string
  lease_length: number
  utilities_included: boolean
  images: string[]
  amenities: string[]
  shared_room: boolean
  total_bedrooms: number
  total_bathrooms: number
  owner_id: string
  created_at: string
}

export default function ListingsPage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [savedListings, setSavedListings] = useState<string[]>([])  
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    bathrooms: '',
    utilitiesIncluded: false,
    furnished: false,
    parking: false,
    pets: false
  })

  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    checkUser()
    fetchListings()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
    
    if (user) {
      fetchSavedListings(user.id)
    }
  }

  const fetchListings = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('listing_status', 'active')
        .eq('verification_status', 'approved')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching listings:', error)
        return
      }

      setListings(data || [])
    } catch (error) {
      console.error('Error fetching listings:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSavedListings = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('saved_listings')
        .select('listing_id')
        .eq('user_id', userId)

      if (error) {
        console.error('Error fetching saved listings:', error)
        return
      }

      setSavedListings(data?.map((item: { listing_id: string }) => item.listing_id) || [])
    } catch (error) {
      console.error('Error fetching saved listings:', error)
    }
  }

  const toggleSaveListing = async (listingId: string) => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    const isSaved = savedListings.includes(listingId)

    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_listings')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listingId)

        if (!error) {
          setSavedListings(prev => prev.filter(id => id !== listingId))
        }
      } else {
        const { error } = await supabase
          .from('saved_listings')
          .insert({
            user_id: user.id,
            listing_id: listingId
          })

        if (!error) {
          setSavedListings(prev => [...prev, listingId])
        }
      }
    } catch (error) {
      console.error('Error toggling saved listing:', error)
    }
  }

  const applyFilters = (listings: Listing[]) => {
    return listings.filter(listing => {
      if (filters.minPrice && listing.price < parseInt(filters.minPrice)) return false
      if (filters.maxPrice && listing.price > parseInt(filters.maxPrice)) return false
      if (filters.bedrooms && listing.total_bedrooms !== parseInt(filters.bedrooms)) return false
      if (filters.bathrooms && listing.total_bathrooms !== parseInt(filters.bathrooms)) return false
      if (filters.utilitiesIncluded && !listing.utilities_included) return false
      return true
    })
  }

  const filteredListings = applyFilters(listings)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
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
                href="/listings/create"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Post Listing
              </Link>
              {user ? (
                <Link
                  href="/dashboard"
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Housing Listings</h1>
            <p className="mt-2 text-gray-600">
              {filteredListings.length} listings available near University of Manitoba
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <FunnelIcon className="h-4 w-4 mr-2" />
              Filters
            </button>
            
            <div className="flex rounded-md shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 text-sm font-medium rounded-l-md border ${
                  viewMode === 'grid'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <ViewColumnsIcon className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-2 text-sm font-medium rounded-r-md border-t border-r border-b ${
                  viewMode === 'map'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <MapIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range (CAD/month)
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bedrooms
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  value={filters.bedrooms}
                  onChange={(e) => setFilters({...filters, bedrooms: e.target.value})}
                >
                  <option value="">Any</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4+</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bathrooms
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  value={filters.bathrooms}
                  onChange={(e) => setFilters({...filters, bathrooms: e.target.value})}
                >
                  <option value="">Any</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3+</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Features
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={filters.utilitiesIncluded}
                      onChange={(e) => setFilters({...filters, utilitiesIncluded: e.target.checked})}
                    />
                    <span className="ml-2 text-sm text-gray-700">Utilities included</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Listings Grid */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <div key={listing.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                {/* Image placeholder */}
                <div className="h-48 bg-gray-200 relative">
                  {listing.images && listing.images.length > 0 ? (
                    <Image
                      src={listing.images[0]}
                      alt={listing.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <HomeIcon className="h-16 w-16 text-gray-400" />
                    </div>
                  )}
                  
                  <button
                    onClick={() => toggleSaveListing(listing.id)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white shadow-sm hover:shadow-md"
                  >
                    {savedListings.includes(listing.id) ? (
                      <HeartSolidIcon className="h-5 w-5 text-red-500" />
                    ) : (
                      <HeartIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {listing.title}
                    </h3>
                    <span className="text-lg font-bold text-blue-600">
                      {formatCurrency(listing.price, listing.currency)}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    <span className="truncate">{listing.address}</span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {listing.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <div className="flex items-center space-x-4">
                      <span>{listing.total_bedrooms} bed</span>
                      <span>{listing.total_bathrooms} bath</span>
                      {listing.shared_room && <span>Shared</span>}
                    </div>
                    <div className="flex items-center">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      <span>{new Date(listing.available_from).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      {listing.utilities_included && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <WifiIcon className="h-3 w-3 mr-1" />
                          Utilities
                        </span>
                      )}
                      {listing.amenities?.includes('parking') && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <TruckIcon className="h-3 w-3 mr-1" />
                          Parking
                        </span>
                      )}
                    </div>
                    
                    <Link
                      href={`/listings/${listing.id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Map View */}
        {viewMode === 'map' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="h-96 bg-gray-200 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <MapIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Map view coming soon</p>
                <p className="text-sm text-gray-500 mt-2">
                  Interactive map with listing locations will be available in the next update
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredListings.length === 0 && !loading && (
          <div className="text-center py-12">
            <HomeIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your filters or check back later for new listings.
            </p>
            <Link
              href="/listings/create"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Post a Listing
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
