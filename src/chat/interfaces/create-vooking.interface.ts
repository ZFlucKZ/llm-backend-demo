export interface CreateBookingPayload {
  appointment_datetime: string; // YYYY-MM-DD HH:mm
  doctor_id: string;
  service_id: string;
  patient_id: string;
}
