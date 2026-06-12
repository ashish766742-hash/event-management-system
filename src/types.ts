// Types definition for the Event Management System frontend

export interface PythonFile {
  name: string;
  content: string;
}

export interface VenueData {
  venue_id: string;
  venue_name: string;
  capacity: number;
  availability_status: string;
  bookings: Record<string, string>;
}

export interface EventData {
  event_id: string;
  event_name: string;
  category: string;
  date: string;
  venue_id: string;
  registration_fee: number;
  capacity: number;
  participant_ids: string[];
}

export interface ParticipantData {
  person_id: string;
  name: string;
  email: string;
  mobile_number: string;
  participant_id: string;
  registered_events: string[];
}

export interface OrganizerData {
  person_id: string;
  name: string;
  email: string;
  mobile_number: string;
  organizer_id: string;
  assigned_events: string[];
}

export interface RegistrationData {
  registration_id: string;
  participant_id: string;
  event_id: string;
  registration_date: string;
}

export interface PaymentData {
  payment_id: string;
  registration_id: string;
  amount: number;
  payment_status: string;
  payment_date: string;
}

export interface ScheduleData {
  schedule_id: string;
  event_id: string;
  event_sessions: {
    time: string;
    title: string;
    speaker: string;
  }[];
}

export interface CertificateData {
  certificate_id: string;
  participant_name: string;
  event_name: string;
  issue_date: string;
}

export interface SystemStats {
  total_events: number;
  total_participants: number;
  total_registrations: number;
  total_revenue: number;
  venues_count: number;
  category_distribution: Record<string, number>;
}
