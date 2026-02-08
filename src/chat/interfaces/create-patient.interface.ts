export interface CreatePatientPayload {
  id?: string;
  name?: string;
  phone?: string;
  email?: string;
  date_of_birth?: string;
  allergies?: string;
  nationality?: string;
  provide_at_clinic?: boolean;
}
