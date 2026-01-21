{/*export interface Event {
  eventId: string;
  name: string;
  description: string;
  city: string;
  address: string;
  startDate: string;
  endDate: string;
  status: "UPCOMING" | "ONGOING" | "COMPLETED";
  organizerId: string;
  volunteersNeeded?: number;
  registrationAllowed?: boolean;
  maxAllowedRegistrations?: number;
}

export interface User {
  emailId: string;
  phoneNumber: string;
  address: string;
  userRole: "VOLUNTEER" | "ORGANIZER";
}

export type UserRole = "VOLUNTEER" | "ORGANIZER"; 
*/}

export interface Event {
  eventId: number;
  eventName: string;
  description: string;
  startDate: string;
  endDate: string;
  city: string;
  address: string;
  volunteersNeeded: number;

  status: "UPCOMING" | "ONGOING" | "COMPLETED";

  // Volunteer-specific
  registrationStatus?: "REGISTERED" | "UNREGISTERED";
  feedbackGiven?: boolean;

  // Organizer-specific
  organizerId?: string;

  // OPTIONAL (only if fetched from full event API)

}

