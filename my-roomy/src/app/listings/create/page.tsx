'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseClient } from '@/lib/supabase'
import { HomeIcon, PhotoIcon, MapPinIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline'

interface ListingData {
  title: string
  description: string
  address: string
  price: number
  available_from: string
  lease_length: number
  utilities_included: boolean
  shared_room: boolean
  total_bedrooms: number
  total_bathrooms: number
  amenities: string[]
  rules: string[]
  images: string[]
}

export default function CreateListingPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [listingData, setListingData] = useState<ListingData>({
    title: '',
    description: '',
    address: '',
    price: 0,
    available_from: '',
    lease_length: 12,
    utilities_included: false,
    shared_room: false,
    total_bedrooms: 1,
    total_bathrooms: 1,
    amenities: [],
    rules: [],
    images: []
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
    setListingData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleAmenityToggle = (amenity: string) => {
    setListingData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleAddRule = () => {
    const rule = prompt('Enter a house rule:')
    if (rule && rule.trim()) {
      setListingData(prev => ({
        ...prev,
        rules: [...prev.rules, rule.trim()]
      }))
    }
  }

  const handleRemoveRule = (index: number) => {
    setListingData(prev => ({
      ...prev,
      rules: prev.rules.filter((_, i) => i !== index)
    }))
  }

  const handleNext = () => {
    if (step < 3) {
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
      const { data, error } = await supabase
        .from('listings')
        .insert({
          owner_id: user.id,
          title: listingData.title,
          description: listingData.description,
          address: listingData.address,
          price: listingData.price,
          currency: 'CAD',
          available_from: listingData.available_from,
          lease_length: listingData.lease_length,
          utilities_included: listingData.utilities_included,
          shared_room: listingData.shared_room,
          total_bedrooms: listingData.total_bedrooms,
          total_bathrooms: listingData.total_bathrooms,
          amenities: listingData.amenities,
          rules: listingData.rules,
          images: listingData.images,
          verification_status: 'pending',
          listing_status: 'active'
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating listing:', error)
        return
      }

      router.push(`/listings/${data.id}`)
    } catch (error) {
      console.error('Error creating listing:', error)
    } finally {
      setLoading(false)
    }
  }

  const commonAmenities = [
    'WiFi', 'Parking', 'Laundry', 'Kitchen', 'Furnished', 'Air Conditioning',
    'Heating', 'Dishwasher', 'Microwave', 'Gym', 'Pool', 'Balcony',
    'Garden', 'Storage', 'Bike Storage', 'Pet Friendly'
  ]

  if (!user) {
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
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4">
            <Link href="/listings" className="flex items-center">
              <HomeIcon className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Post a Listing</h1>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= stepNum ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {stepNum}
                </div>
                {stepNum < 3 && (
                  <div className={`w-24 h-1 mx-2 ${step > stepNum ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                )}
              </div>
            ))}
          </div>
          <div className="text-center text-sm text-gray-600">
            Step {step} of 3: {
              step === 1 ? 'Basic Information' :
              step === 2 ? 'Details & Amenities' :
              'Review & Publish'
            }
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* Step 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Basic Information</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Listing Title *
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Cozy 2BR apartment near campus"
                  value={listingData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  rows={4}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe your space, what makes it special, and what you're looking for in a roommate..."
                  value={listingData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <div className="relative">
                  <MapPinIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter the address or area"
                    value={listingData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monthly Rent (CAD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      required
                      min="0"
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="1200"
                      value={listingData.price || ''}
                      onChange={(e) => handleInputChange('price', parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Available From *
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={listingData.available_from}
                    onChange={(e) => handleInputChange('available_from', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bedrooms
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={listingData.total_bedrooms}
                    onChange={(e) => handleInputChange('total_bedrooms', parseInt(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bathrooms
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={listingData.total_bathrooms}
                    onChange={(e) => handleInputChange('total_bathrooms', parseInt(e.target.value))}
                  >
                    {[1, 2, 3, 4].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lease Length
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={listingData.lease_length}
                    onChange={(e) => handleInputChange('lease_length', parseInt(e.target.value))}
                  >
                    <option value={4}>4 months</option>
                    <option value={8}>8 months</option>
                    <option value={12}>12 months</option>
                    <option value={24}>24 months</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={listingData.utilities_included}
                    onChange={(e) => handleInputChange('utilities_included', e.target.checked)}
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Utilities included (electricity, water, internet)
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={listingData.shared_room}
                    onChange={(e) => handleInputChange('shared_room', e.target.checked)}
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    This is a shared room
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Details & Amenities */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Details & Amenities</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Amenities
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {commonAmenities.map((amenity) => (
                    <label key={amenity} className="flex items-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={listingData.amenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                      />
                      <span className="ml-2 text-sm text-gray-700">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  House Rules
                </label>
                <div className="space-y-2">
                  {listingData.rules.map((rule, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md">
                      <span className="text-sm text-gray-700">{rule}</span>
                      <button
                        onClick={() => handleRemoveRule(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <XMarkIcon className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={handleAddRule}
                    className="flex items-center text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Add Rule
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Photos
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm text-gray-600 mb-2">
                    Photo upload coming soon
                  </p>
                  <p className="text-xs text-gray-500">
                    For now, you can add photos after creating the listing
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Review & Publish */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Review Your Listing</h2>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{listingData.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{listingData.description}</p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Address:</span> {listingData.address}
                  </div>
                  <div>
                    <span className="font-medium">Price:</span> ${listingData.price}/month
                  </div>
                  <div>
                    <span className="font-medium">Available:</span> {listingData.available_from}
                  </div>
                  <div>
                    <span className="font-medium">Lease:</span> {listingData.lease_length} months
                  </div>
                  <div>
                    <span className="font-medium">Bedrooms:</span> {listingData.total_bedrooms}
                  </div>
                  <div>
                    <span className="font-medium">Bathrooms:</span> {listingData.total_bathrooms}
                  </div>
                </div>

                {listingData.amenities.length > 0 && (
                  <div className="mt-3">
                    <span className="font-medium text-sm">Amenities:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {listingData.amenities.map((amenity) => (
                        <span key={amenity} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <h4 className="font-medium text-yellow-800 mb-2">Before you publish:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Your listing will be reviewed before going live</li>
                  <li>• Make sure all information is accurate</li>
                  <li>• You can edit your listing after publishing</li>
                  <li>• Verified students will be able to contact you</li>
                </ul>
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
            
            {step < 3 ? (
              <button
                onClick={handleNext}
                disabled={
                  (step === 1 && (!listingData.title || !listingData.description || !listingData.address || !listingData.price))
                }
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Publishing...' : 'Publish Listing'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
