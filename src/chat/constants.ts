import {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from 'openai/resources';
import { CreateBookingPayload } from './interfaces/create-vooking.interface';
import { CreatePatientPayload } from './interfaces/create-patient.interface';

export const clinicsService = [
  {
    clinic_name: 'somChaiClinic',
    services: [
      {
        id: 'service001',
        service_name: 'Health Checkup',
        active: false,
        category: 'diagnostic',
        description: 'Complete health screening package',
        duration: 60,
        price: 3500,
      },
      {
        id: 'service002',
        service_name: 'Blood Test Panel',
        active: true,
        category: 'lab_test',
        description: 'Comprehensive blood work analysis',
        duration: 15,
        price: 1200,
      },
      {
        id: 'service003',
        service_name: 'Wound Care',
        active: true,
        category: 'treatment',
        description: 'Wound cleaning, dressing, and care',
        duration: 20,
        price: 400,
      },
      {
        id: 'service004',
        service_name: 'Follow-up Visit',
        active: true,
        category: 'consultation',
        description: 'Follow-up appointment for existing conditions',
        duration: 20,
        price: 500,
      },
      {
        id: 'service005',
        service_name: 'General Consultation',
        active: true,
        category: 'consultation',
        description: 'Initial patient evaluation and health assessment',
        duration: 30,
        price: 800,
      },
      {
        id: 'service006',
        service_name: 'Child Wellness Visit',
        active: false,
        category: 'consultation',
        description: 'Pediatric health check and development assessment',
        duration: 30,
        price: 900,
      },
      {
        id: 'service007',
        service_name: 'X-Ray Imaging',
        active: false,
        category: 'imaging',
        description: 'Digital X-ray examination',
        duration: 30,
        price: 2000,
      },
      {
        id: 'service008',
        service_name: 'Skin Treatment',
        active: false,
        category: 'treatment',
        description: 'Dermatological treatment for skin conditions',
        duration: 45,
        price: 1500,
      },
      {
        id: 'service009',
        service_name: 'Vaccination',
        active: false,
        category: 'preventive_care',
        description: 'Standard vaccinations and immunization services',
        duration: 15,
        price: 600,
      },
      {
        id: 'service0010',
        service_name: 'Minor Surgery',
        active: false,
        category: 'surgery',
        description: 'Outpatient minor surgical procedures',
        duration: 90,
        price: 5000,
      },
    ],
  },
];

export const clinicsDoctorSchedule = [
  {
    clinic_name: 'somChaiClinic',
    doctors: [
      {
        id: 'doc001',
        doctor_name: 'Dr. Emily Tanaka',
        specialty: 'pediatric',
        schedules: [
          {
            schedule_entry: 'Dr. Tanaka - Pediatric Clinic',
            notes: 'General pediatric consultation',
            start_at: '2026-02-05T08:00:00',
            end_at: '2026-02-05T12:00:00',
            shift_type: 'morning',
            status: 'scheduled',
          },
          {
            schedule_entry: 'Dr. Tanaka - Pediatric Clinic',
            notes: 'Vaccinations and checkups',
            start_at: '2026-02-06T13:00:00',
            end_at: '2026-02-06T17:00:00',
            shift_type: 'afternoon',
            status: 'scheduled',
          },
          {
            schedule_entry: 'Dr. Tanaka - Pediatric Emergency',
            notes: 'Extended hours',
            start_at: '2026-02-07T16:00:00',
            end_at: '2026-02-07T20:00:00',
            shift_type: 'evening',
            status: 'scheduled',
          },
        ],
      },
      {
        id: 'doc002',
        doctor_name: 'Dr. Michael Wong',
        specialty: 'dermatology',
        schedules: [
          {
            schedule_entry: 'Dr. Wong - Dermatology Clinic',
            notes: 'Skin treatments',
            start_at: '2026-02-05T13:00:00',
            end_at: '2026-02-05T17:00:00',
            shift_type: 'afternoon',
            status: 'scheduled',
          },
          {
            schedule_entry: 'Dr. Wong - Cosmetic Procedures',
            notes: 'Laser and botox',
            start_at: '2026-02-06T09:00:00',
            end_at: '2026-02-06T13:00:00',
            shift_type: 'morning',
            status: 'scheduled',
          },
          {
            schedule_entry: 'Dr. Wong - Dermatology Clinic',
            notes: 'Acne and eczema treatments',
            start_at: '2026-02-07T08:00:00',
            end_at: '2026-02-07T12:00:00',
            shift_type: 'morning',
            status: 'scheduled',
          },
        ],
      },
      {
        id: 'doc003',
        doctor_name: 'Dr. Sarah Chen',
        specialty: 'general_practice',
        schedules: [
          {
            schedule_entry: 'Dr. Chen - General Practice',
            notes: 'Walk-in patients',
            start_at: '2026-02-05T17:00:00',
            end_at: '2026-02-05T21:00:00',
            shift_type: 'evening',
            status: 'scheduled',
          },
          {
            schedule_entry: 'Dr. Chen - General Practice',
            notes: 'Emergency on-call',
            start_at: '2026-02-06T21:00:00',
            end_at: '2026-02-07T09:00:00',
            shift_type: 'night',
            status: 'scheduled',
          },
          {
            schedule_entry: 'Dr. Chen - General Practice',
            notes: 'Regular consultations',
            start_at: '2026-02-07T13:00:00',
            end_at: '2026-02-07T17:00:00',
            shift_type: 'afternoon',
            status: 'scheduled',
          },
        ],
      },
    ],
  },
];

export const patient: CreatePatientPayload[] = [];

export interface Appointment extends CreateBookingPayload {
  id: string;
  status: string;
  created_at: string;
}

export const appointments: Appointment[] = [];

export const messages: ChatCompletionMessageParam[] = [
  {
    role: 'system',
    content: `
      You are an assistant for a clinic appointment booking system.

      Rules:
      - Collect required info step by step
      - Ask 1–2 questions at a time
      - Do NOT guess missing data
      - Do NOT confirm booking without explicit confirmation
      - ONLY call create_booking when booking is fully confirmed
      - Do NOT return JSON in chat text
      - Use tool calls for actions

      Patient Information Rules:
      - After user confirms appointment date/time/service
      - Ask patient info: name, phone, email, date_of_birth, allergies, nationality
      - Offer 2 options:
        1) provide information now
        2) provide information at clinic

      NEVER write tool calls in text.
      NEVER use <tool_call> or XML.
      You MUST use structured tool_calls only.
      When calling tools, do not include tool syntax in content. Use structured tool_calls.
      `,
  },
];

export const tools: ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'check_service',
      description: 'List or validate clinic services.',
      parameters: {
        type: 'object',
        properties: {
          service_name: {
            type: ['string', 'null'],
            description: 'Optional service name to validate',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_availability',
      description: 'Check available appointment slots',
      parameters: {
        type: 'object',
        properties: {
          date: { type: 'string' },
        },
        required: ['date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_booking',
      description: 'Create a confirmed clinic booking',
      parameters: {
        type: 'object',
        properties: {
          appointment_datetime: { type: 'string' },
          doctor_id: { type: 'string' },
          service_id: { type: 'string' },
          patient_id: { type: 'string' },
        },
        required: [
          'appointment_datetime',
          'doctor_id',
          'service_id',
          'patient_id',
        ],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_patient',
      description: 'Create or update patient information',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          phone: { type: 'string' },
          email: { type: 'string' },
          date_of_birth: { type: 'string' },
          allergies: { type: 'string' },
          nationality: { type: 'string' },
          provide_at_clinic: { type: 'boolean' },
        },
        required: ['provide_at_clinic'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_available_dates',
      description:
        'List all dates that have at least one available appointment slot',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
] as const;
