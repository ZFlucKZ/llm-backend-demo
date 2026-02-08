import { Injectable } from '@nestjs/common';
import { CreateChatDto } from './dto/create-chat.dto';
// import { UpdateChatDto } from './dto/update-chat.dto';

import OpenAI from 'openai';

import {
  appointments,
  clinicsDoctorSchedule,
  clinicsService,
  messages,
  patient,
  tools,
} from './constants';
import { CreatePatientPayload } from './interfaces/create-patient.interface';
import { CreateBookingPayload } from './interfaces/create-vooking.interface';

@Injectable()
export class ChatService {
  private client: OpenAI;

  private toolHandlers = {
    check_service: (args) => this.check_service(args),
    check_availability: (args) => this.check_availability(args),
    create_patient: (args) => this.create_patient(args),
    create_booking: (args) => this.create_booking(args),
    list_available_dates: () => this.list_available_dates(),
  };

  constructor() {
    this.client = new OpenAI({
      apiKey: 'xxxxxxxxxxxxxxxxxx',
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'llm-backend',
      },
    });
  }

  // async create(createChatDto: CreateChatDto) {
  //   messages.push({ role: 'user', content: createChatDto.message });

  //   const res = await this.client.chat.completions.create({
  //     model: 'z-ai/glm-4.5-air:free',
  //     messages: messages,
  //     tools: tools,
  //     tool_choice: 'auto',
  //   });

  //   const msg = res.choices[0].message;

  //   if (!msg.tool_calls && msg.content?.includes('<tool')) {
  //     return 'Processing your request...';
  //   }

  //   if (!msg.tool_calls) {
  //     messages.push(msg);
  //     console.log('return 1');
  //     return msg.content;
  //   }

  //   messages.push(msg);

  //   // 🔧 run tools
  //   for (const call of msg.tool_calls) {
  //     console.log(call);

  //     if (call.type !== 'function' || !('function' in call)) continue;

  //     const toolName = call.function.name;
  //     // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  //     const args = JSON.parse(call.function.arguments || '{}');

  //     let result: any;

  //     // switch (toolName) {
  //     //   case 'check_availability':
  //     //     result = this.check_availability(args);
  //     //     break;

  //     //   case 'check_service':
  //     //     result = this.check_service(args);
  //     //     break;

  //     //   case 'create_patient':
  //     //     result = this.create_patient(args);
  //     //     break;

  //     //   case 'create_booking':
  //     //     result = this.create_booking(args);
  //     //     break;

  //     //   case 'list_available_dates':
  //     //     result = this.list_available_dates();
  //     //     break;

  //     //   default:
  //     //     result = { error: 'unknown tool' };
  //     // }

  //     const handler = this.toolHandlers[toolName];
  //     result = handler ? handler(args) : { error: 'unknown tool' };

  //     messages.push({
  //       role: 'tool',
  //       tool_call_id: call.id,
  //       content: JSON.stringify(result),
  //     });
  //   }

  //   messages.push({
  //     role: 'system',
  //     content: `
  //       FINAL RESPONSE MODE:
  //       - All tool calls have been executed successfully.
  //       - Do NOT call any tools.
  //       - Do NOT ask any more questions.
  //       - Do NOT include tool syntax, XML, or JSON.
  //       - Reply with a short, clear confirmation of the result for the user.
  //       `,
  //   });

  //   const second = await this.client.chat.completions.create({
  //     model: 'z-ai/glm-4.5-air:free',
  //     messages: messages,
  //     tool_choice: 'none',
  //   });

  //   const finalMsg = second.choices[0].message;
  //   messages.push(finalMsg);

  //   const text = finalMsg.content?.trim();

  //   if (!text) return '✅ ดำเนินการเรียบร้อยแล้วครับ';

  //   if (text.includes('<tool') || finalMsg.tool_calls?.length) {
  //     return '✅ ดำเนินการเรียบร้อยแล้วครับ';
  //   }

  //   return text;

  //   // return finalMsg.content;
  // }

  async create(createChatDto: CreateChatDto) {
    messages.push({ role: 'user', content: createChatDto.message });

    while (true) {
      const res = await this.client.chat.completions.create({
        model: 'z-ai/glm-4.5-air:free',
        messages,
        tools,
        tool_choice: 'auto',
      });

      const msg = res.choices[0].message;
      messages.push(msg);

      if (!msg.tool_calls || msg.tool_calls.length === 0) {
        return msg.content;
      }

      // 🔧 run tools
      for (const call of msg.tool_calls) {
        if (call.type !== 'function') continue;

        const toolName = call.function.name;
        const args = JSON.parse(call.function.arguments || '{}');

        const handler = this.toolHandlers[toolName];
        const result = handler ? handler(args) : { error: 'unknown tool' };

        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: JSON.stringify(result),
        });
      }
    }
  }

  findAll() {
    return `This action ret urns all chat`;
  }

  check_service({ service_name }: { service_name?: string | null }) {
    const clinic = clinicsService[0];

    const activeServices = clinic.services.filter((s) => s.active === true);

    if (!service_name) {
      return {
        clinic_name: clinic.clinic_name,
        available_services: activeServices.map((s) => ({
          id: s.id,
          name: s.service_name,
          category: s.category,
          price: s.price,
          duration: s.duration,
        })),
      };
    }

    const found = activeServices.find((s) =>
      s.service_name.toLowerCase().includes(service_name.toLowerCase()),
    );

    if (!found) {
      return {
        error: 'SERVICE_UNAVAILABLE',
        message: `The service "${service_name}" is currently not available.`,
      };
    }

    return {
      id: found.id,
      name: found.service_name,
      category: found.category,
      price: found.price,
      duration: found.duration,
    };
  }

  check_availability({ date }: { date: string }) {
    const clinic = clinicsDoctorSchedule[0];

    const availableDoctors = clinic.doctors
      .map((doc) => {
        const schedules = doc.schedules.filter(
          (s) => s.start_at.startsWith(date) && s.status === 'scheduled',
        );

        if (schedules.length === 0) return null;

        return {
          doctor_id: doc.id,
          doctor_name: doc.doctor_name,
          specialty: doc.specialty,
          available_slots: schedules.map((s) => ({
            start_at: s.start_at,
            end_at: s.end_at,
            shift_type: s.shift_type,
            notes: s.notes,
          })),
        };
      })
      .filter(Boolean);

    if (availableDoctors.length === 0) {
      return {
        error: 'NO_AVAILABILITY',
        message: `No doctors are available on ${date}.`,
      };
    }

    return {
      date,
      available_doctors: availableDoctors,
    };
  }

  create_booking(payload: CreateBookingPayload) {
    const booking = {
      id: `apt_${appointments.length + 1}`,
      status: 'confirmed',
      ...payload,
      created_at: new Date().toISOString(),
    };

    appointments.push(booking);

    console.log('---------- update appointments ----------');
    console.log(appointments);

    return booking;
  }

  create_patient(payload: CreatePatientPayload) {
    if (!payload.email) {
      const newPatient = {
        id: `pat_${patient.length + 1}`,
        ...payload,
        created_at: new Date().toISOString(),
      };
      patient.push(newPatient);

      console.log('---------- update patient ----------');
      console.log(patient);
      return { patient_id: newPatient.id, status: 'created' };
    }

    const existing = patient.find((p) => p.email === payload.email);

    if (existing) {
      Object.assign(existing, payload);
      return { status: 'updated', patient_id: existing.id };
    }

    const newPatient = {
      id: `pat_${patient.length + 1}`,
      ...payload,
      created_at: new Date().toISOString(),
    };

    patient.push(newPatient);

    console.log('---------- update patient ----------');
    console.log(patient);

    return {
      patient_id: newPatient.id,
      status: 'created',
    };
  }

  list_available_dates() {
    const clinic = clinicsDoctorSchedule[0];

    const dates = Array.from(
      new Set(
        clinic.doctors.flatMap((doc) =>
          doc.schedules
            .filter((s) => s.status === 'scheduled')
            .map((s) => s.start_at.split('T')[0]),
        ),
      ),
    );

    return {
      available_dates: dates.sort(),
    };
  }
}

// Hello, is it possible to arrange a consultation?
