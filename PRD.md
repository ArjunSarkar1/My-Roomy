# Product Requirements Document (PRD)

**Product:** Student Housing & Roommate Match — Web App

**Partner (initial):** University of Manitoba

**Author:** (Product Team)

**Date:** 2025-09-09

---

## 1. Executive summary

Students at the University of Manitoba (especially international students) face rising housing costs, shortage of transparent listings, and difficulty finding compatible roommates. This web app connects verified students with housing listings and potential roommates, focusing on affordability, trust, and ease of use. The initial launch will be a lightweight, secure web application integrated with University of Manitoba systems where possible, with plans to expand to other Canadian institutions.

**Primary goals:**
- Help students find affordable housing near campus.
- Help students find compatible roommates with shared living preferences.
- Reduce friction and risk using verification, ratings, and university partnership.
- Provide an admin interface for university housing teams to monitor and support students.

---

## 2. Scope (MVP vs future)

### MVP (Phase 1)
- Student sign-up and verification (university email or Student ID + selfie).
- Profile creation with key fields and preferences.
- Listings feed filtered by proximity, price, and availability.
- Roommate search with match scoring and filters.
- In-app messaging (basic) and interest/booking requests.
- Ratings and feedback on roommate experiences.
- Admin dashboard for University of Manitoba for verification queue, moderation, and analytics.

### Phase 2 (post-MVP)
- SSO integration with university identity provider.
- Advanced matching algorithm (machine learning + behavioral data).
- Calendar & lease management tools.
- Payment/holding-deposit facilitation (optional) and premium listings.
- Third-party background/ID checks (opt-in).
- Mobile responsive PWA and offline support.

### Phase 3 (scale)
- Multi-institution onboarding flows and configurable university-branded portals.
- Integrations with housing providers, landlords, and property managers.
- Internationalized UX and multi-language support.

---

## 3. Personas

1. **Mina — International undergrad**
   - Age 19, new to Canada, needs affordable room near campus, limited local network, wants verified roommates.
2. **Daniel — Grad student**
   - Age 26, has a part-time schedule, wants quiet roommate and no parties, flexible on budget.
3. **Landlord / Listing Owner**
   - Renting a 3-bedroom near campus, wants vetted student tenants and a streamlined booking process.
4. **UM Housing Admin**
   - Needs oversight, analytics on student housing stress, ability to moderate listings and support appeals.

---

## 4. User stories & acceptance criteria

### 4.1 Sign-up & verification
- **As a student** I want to sign up and prove I'm a University of Manitoba student so that others can trust my profile.
  - AC: Can register with university email OR upload student ID + selfie. Verification badge appears once approved.
  - AC: Verification status visible on profile.

### 4.2 Profile
- **As a user** I want a detailed profile so I can signal preferences to potential roommates.
  - AC: Profile fields stored and editable.
  - AC: Preferences used in matching and visible where appropriate.

### 4.3 Discover listings
- **As a user** I want to browse filtered housing listings by price, distance, move-in date, and amenities.
  - AC: Map and list views; sorting and saved searches.

### 4.4 Roommate matching
- **As a user** I want to discover compatible roommates and message them securely.
  - AC: Matching algorithm returns ranked candidates with compatibility score and top shared preferences.

### 4.5 Feedback & safety
- **As a user** I want to rate roommates and report unsafe behavior.
  - AC: Rating and reporting flows; flagged users move to moderation queue.

---

## 5. Functional requirements

### 5.1 Core entities & data model (high-level)
- **User**: id, full_name, university_verified (bool), student_id, email, date_of_birth, age, gender, pronouns, nationality, languages, faculty, major, year, profile_photo, selfie_for_verification, bio, preferences (JSON), lifestyle_tags, verification_badges, created_at, updated_at.
- **Preferences** (structured): budget_min, budget_max, desired_move_in_date, lease_length, smoking (yes/no), drinking, pets_allowed (no, yes-small, yes-any), cleanliness (scale), sleep_schedule, study_schedule, guest_policy, parking_needed, number_of_roommates_desired, furnished (yes/no), accessibility_needs.
- **Listing**: id, owner_id (user or landlord), title, description, address (or area), geolocation, price, currency, available_from, lease_length, utilities_included, images, amenities, rules, shared_room (bool), total_bedrooms, total_bathrooms, created_at, updated_at, verification_status.
- **Match**: user_a_id, user_b_id, compatibility_score, shared_preferences, last_interaction_at, status (pending/connected/blocked).
- **Message**: conversation_id, sender_id, receiver_id(s), body, attachments, read_at, created_at.
- **Review**: reviewer_id, reviewee_id, rating (1-5), tags, comment, created_at.

### 5.2 Key flows & pages
- Landing page (university-branded) with value props and quick verification CTA.
- Sign-up / verification flow and progressive onboarding.
- Dashboard: matches, saved listings, messages, verification status.
- Listings feed with map / list toggle.
- Listing detail page with contact/request flow and calendar availability.
- Roommate discovery feed with compatibility score and filters.
- Profile page (view / edit) with badges and verification info.
- Admin dashboard for UM: verification queue, flagged reports, usage analytics, export.

### 5.3 Pre-screen survey (onboarding)
See [survey structure in earlier section]. Progressive, user-friendly, and optimized for mobile.

---

## 6. Verification options (student status)
Recommended MVP: University email verification (Option B) + ID upload/selfie (Option C). Admin queue to handle exceptions.

---

## 7. Trust & safety
- Verified badges
- Reviews & ratings
- Reporting flow
- Moderation tools
- Safety guidance content
- Optional background checks (future phase)

---

## 8. Matching algorithm (high level)
Rule-based MVP scoring with weighted logistics, lifestyle, and social preferences. Explainable match scores. ML-based re-ranking in future.

---

## 9. UX & UI (pages & components)
- Landing, Onboarding, Dashboard, Listings feed, Map view, Listing detail, Roommate feed, Profile, Messages, Admin dashboard.

---

## 10. Design system (tokens + components)
See [design system section above]. Includes color tokens, typography, spacing, radii, shadows, core components, iconography, motion guidelines.

---

## 11. Privacy, legal & compliance
- Comply with PIPEDA, provincial rules, FIPPA.
- Secure storage & encryption.
- Account deletion & data export.
- Clear terms & privacy policy.

---

## 12. Metrics & success criteria
- Adoption: % of student body verified.
- Engagement: DAU/MAU, matches per user.
- Conversion: placements achieved.
- Quality: roommate ratings, report rate.
- Support: verification turnaround time.

---

## 13. Admin & University partnership features
- Branded portal
- Verification queue
- Moderation dashboard
- Analytics reports
- Data export

---

## 14. Tech & integration notes
- Stack: Next.js + TypeScript + Tailwind, Postgres/Supabase, Node.js backend, JWT auth.
- Integrations: Maps API, SendGrid/Twilio, SSO (future).

---

## 15. Roadmap & milestones
- Weeks 0-2: Scope + PRD sign-off.
- Weeks 3-6: Prototype & testing.
- Weeks 7-14: Core dev (auth, onboarding, profiles, listings).
- Weeks 15-20: Matching, roommate feed, admin dashboard.
- Weeks 21-24: Beta launch.
- Months 7-12: Expand features & institutions.

---

## 16. Open questions
- Who manages student verification at UM?
- Allowed level of data sharing?
- Scope for landlords vs. only student postings?
- Payments & deposits included or excluded in MVP?

---

## 17. Profile fields (final suggested)
See [appendix in earlier section]. Includes full demographic, lifestyle, preferences, and emergency contact.

---

## 18. Next steps
1. Review PRD with UM housing and compliance.
2. Confirm MVP verification path.
3. Prototype and run student testing.
4. Begin development sprints.

---

## 19. Risks & mitigations
- **Low adoption**: partner with student associations and international student office.
- **Verification backlog**: invest in automated ID recognition.
- **Privacy concerns**: offer opt-in for sensitive fields; ensure transparency.
- **Fraudulent listings**: allow student reporting, moderation, and flagged listing queue.
- **Cultural/language barriers**: add multi-language support in future.

---

## 20. Long-term vision
- Expand across Canadian universities with institution-branded portals.
- Become the trusted network for student housing and roommate matching.
- Provide insights to universities on housing stress and support needs.
- Explore partnerships with co-ops, housing developers, and government agencies for affordable student housing.

---

*End of PRD.*

