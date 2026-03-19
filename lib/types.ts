export type AppRole = "ta" | "head_ta" | "instructor";
export type RequestStatus = "open" | "claimed" | "cancelled";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: AppRole;
  course_code: string;
  phone: string | null;
  notification_preference: "email" | "dashboard";
  created_at: string;
}

export interface RequestPerson {
  full_name: string;
  email: string;
}

export interface SubRequest {
  id: string;
  requester_id: string;
  claimed_by: string | null;
  course_code: string;
  section_name: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  location: string | null;
  reason: string | null;
  coverage_notes: string | null;
  status: RequestStatus;
  created_at: string;
  claimed_at: string | null;
}

export interface SubRequestWithProfiles extends SubRequest {
  requester: RequestPerson | null;
  claimer: RequestPerson | null;
}

export interface DashboardSnapshot {
  profile: Profile;
  openRequests: SubRequestWithProfiles[];
  myRequests: SubRequestWithProfiles[];
  stats: {
    openCoverageCount: number;
    myOutstandingCount: number;
    coveredThisMonthCount: number;
  };
}
