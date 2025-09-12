// Client-side auth utilities
export function isUniversityEmail(email: string): boolean {
  // Check if email ends with @myumanitoba.ca or other university domains
  const universityDomains = [
    "@myumanitoba.ca",
    "@umanitoba.ca",
    "@student.umanitoba.ca",
  ];

  return universityDomains.some((domain) =>
    email.toLowerCase().endsWith(domain)
  );
}
