"use server";

import { revalidatePath } from "next/cache";
import { ID, Query} from "node-appwrite";
import { Appointment } from "@/types/appwrite.types";
import {InputFile} from "node-appwrite/file"

import {
  APPOINTMENT_COLLECTION_ID,
  DATABASE_ID,
  databases,
  messaging,
  storage,
  PATIENT_COLLECTION_ID,
  DOCTOR_BUCKET_ID,
  DOCTOR_COLLECTION_ID,
  ENDPOINT,
  PROJECT_ID,
} from "../appwrite.config";
import { formatDateTime, parseStringify } from "../utils";
import { sendAppointmentCancelledEmail, sendAppointmentScheduledEmail, sendAppointmentRequestReceivedEmail } from "../email";


export const createAppointment = async (
  appointment: CreateAppointmentParams
) => {
  try {
    const newAppointment = await databases.createDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      ID.unique(),
      appointment
    );

    
    const appt: any = newAppointment;

    const patientId =
      typeof appt.patient === "string" ? appt.patient : appt.patient?.$id;

    if (patientId) {
      const patient = await databases.getDocument(
        DATABASE_ID!,
        PATIENT_COLLECTION_ID!,
        patientId
      );

      
      const patientEmail = (patient as any).email;
      const patientName = (patient as any).name;

      if (patientEmail) {
        await sendAppointmentRequestReceivedEmail({
          patientEmail,
          patientName,
        });
      }
    }

    return parseStringify(newAppointment);
  } catch (error) {
    console.error("An error occurred while creating a new appointment:", error);
  }
};



export const getAppointment = async (appointmentId: string) => {
  try {
    const appointment = await databases.getDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId
    );

    return parseStringify(appointment);
  } catch (error) {
    console.error(
      "An error occurred while retrieving the existing patient:",
      error
    );
  }
};

export const getRecentAppointmentList = async () => {
  try {
    const appointmentsRes = await databases.listDocuments(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      [Query.orderDesc("$createdAt")]
    );

    const appointments = appointmentsRes.documents as Appointment[];

    
    const patientIds = Array.from(
      new Set(
        appointments
          .map((a: any) => (typeof a.patient === "string" ? a.patient : a.patient?.$id))
          .filter(Boolean)
      )
    );

    let patientMap: Record<string, any> = {};
    if (patientIds.length > 0) {
      const patientsRes = await databases.listDocuments(
        DATABASE_ID!,
        PATIENT_COLLECTION_ID!,
        [Query.equal("$id", patientIds)]
      );

      patientMap = Object.fromEntries(
        patientsRes.documents.map((p: any) => [p.$id, p])
      );
    }

    
    const doctorsRes = await databases.listDocuments(
      DATABASE_ID!,
      DOCTOR_COLLECTION_ID!
    );

    const doctorMap: Record<string, any> = {};
    doctorsRes.documents.forEach((doc) => {
        doctorMap[doc.$id] = doc;
    });

    
    const enriched = appointments.map((a: any) => {
      const pid = typeof a.patient === "string" ? a.patient : a.patient?.$id;

      return {
        ...a,
        patient: patientMap[pid] ?? a.patient, 
        doctor: doctorMap[a.primaryPhysician] || null 
      };
    });

    
    const initialCounts = { scheduledCount: 0, pendingCount: 0, cancelledCount: 0 };

    const counts = enriched.reduce((acc, appointment) => {
      if (appointment.status === "scheduled") acc.scheduledCount += 1;
      else if (appointment.status === "pending") acc.pendingCount += 1;
      else if (appointment.status === "cancelled") acc.cancelledCount += 1;
      return acc;
    }, initialCounts);

    return parseStringify({
      totalCount: appointmentsRes.total,
      ...counts,
      documents: enriched,
    });
  } catch (error) {
    console.log(error);
  }
};
















export const updateAppointment = async ({ appointmentId, userId, timeZone, appointment, type }: UpdateAppointmentParams) => {
  try {
    const updatedAppointment = await databases.updateDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId,
      appointment
    );

    if(!updatedAppointment) {
      throw new Error("Appointment not found");
    }

    
    
    const smsMessage = `
      Greetings from HealthOps. 
      ${type === "schedule" 
      ? `Your appointment is confirmed for ${formatDateTime(appointment.schedule!, timeZone).dateTime}
      with Dr. ${appointment.primaryPhysician}` 
        : `We regret to inform that your appointment for ${formatDateTime(appointment.schedule!, timeZone).dateTime} 
        is cancelled. Reason:  ${appointment.cancellationReason}`}.
        `;
    await sendSMSNotification(userId, smsMessage);
    
    
    
    
    
    

       
       
    const appt: any = updatedAppointment;

    const patientId =
      typeof appt.patient === "string" ? appt.patient : appt.patient?.$id;

    if (patientId) {
      const patient = await databases.getDocument(
        DATABASE_ID!,
        PATIENT_COLLECTION_ID!,
        patientId
      );

      
      const patientEmail = (patient as any).email;
      const patientName = (patient as any).name;

      const schedule = appointment.schedule!;
      const doctor = await databases.getDocument(
        DATABASE_ID!,
        DOCTOR_COLLECTION_ID!,
        appt.primaryPhysician
      )
      const doctorName = (doctor as any).name;
      const cancellationReason = appointment.cancellationReason;
      
      

      if (patientEmail) {
        if (type === "schedule") {
          await sendAppointmentScheduledEmail({
            patientEmail,
            patientName,
            schedule,
            doctorName,
            timeZone,
          });
        } else if (type === "cancel") {
          await sendAppointmentCancelledEmail({
            patientEmail,
            patientName,
            schedule,
            doctorName,
            timeZone,
            cancellationReason,
          });
        }
      }
    }

    revalidatePath('/admin');
    return parseStringify(updatedAppointment);
  } catch (error) {
    console.log(error);
  }
};

export const getDoctors = async () => {
  try {
    const doctors = await databases.listDocuments(
      DATABASE_ID!,
      DOCTOR_COLLECTION_ID!
    );
    return parseStringify(doctors.documents);
  } catch (error) {
    console.error(error);
  }
};


export const sendSMSNotification = async (userId: string, content: string) => {
  try {
    const message = await messaging.createSms(
      ID.unique(),
      content,
      [],
      [userId]
    );
    return parseStringify(message);
  } catch (error) {

    console.error("An error occurred while sending sms:", error);
  }
};










export const getDoctorAppointments = async (doctorId: string) => {
  try {
    const appointments = await databases.listDocuments(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      [
        Query.equal("primaryPhysician", [doctorId]), 
        Query.notEqual("status", "cancelled"),
      ]
    );

    
    console.log("Found Appointments:", appointments.documents.length);
    
    return parseStringify(appointments.documents);
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const getDoctor = async (doctorId: string) => {
  try {
    const doctor = await databases.getDocument(
      DATABASE_ID!,
      DOCTOR_COLLECTION_ID!,
      doctorId
    );

    return parseStringify(doctor);
  } catch (error) {
    console.error("An error occurred while fetching the doctor:", error);
  }
};

export const deleteAppointment = async (appointmentId: string) => {
  try {
    const response = await databases.deleteDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId
    );

    revalidatePath("/admin"); 
    return parseStringify(response);
  } catch (error) {
    console.error("An error occurred while deleting the appointment:", error);
  }
  
};



export const getPatientAppointments = async (patientId: string) => {
  try {
    
    const appointments = await databases.listDocuments(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      [
        Query.equal("patient", [patientId]), 
        Query.orderDesc("$createdAt")
      ]
    );

    
    const doctorIds = Array.from(
      new Set(
        appointments.documents
          .map((apt: any) => apt.primaryPhysician)
          .filter(Boolean)
      )
    );

    
    let doctorMap: Record<string, any> = {};
    if (doctorIds.length > 0) {
      const doctorsRes = await databases.listDocuments(
        DATABASE_ID!,
        DOCTOR_COLLECTION_ID!,
        [Query.equal("$id", doctorIds)]
      );

      
      doctorMap = Object.fromEntries(
        doctorsRes.documents.map((doc: any) => [doc.$id, doc])
      );
    }

    
    const enrichedAppointments = appointments.documents.map((apt: any) => ({
      ...apt,
      doctor: doctorMap[apt.primaryPhysician] || null
    }));

    return parseStringify(enrichedAppointments);
  } catch (error) {
    console.error(
      "An error occurred while retrieving patient appointments:",
      error
    );
    return [];
  }
};

export const createDoctor = async (doctor: CreateDoctorParams) => {
  try {
    let file;

    
    if (doctor.image) {
      const blobFile = doctor.image.get("blobFile") as Blob;
      const fileName = doctor.image.get("fileName") as string;

      if (blobFile && fileName) {
          const inputFile = InputFile.fromBuffer(blobFile, fileName);
          file = await storage.createFile(DOCTOR_BUCKET_ID!, ID.unique(), inputFile);
      }
    }

    
    const newDoctor = await databases.createDocument(
      DATABASE_ID!,
      DOCTOR_COLLECTION_ID!,
      ID.unique(),
      {
        name: doctor.name,
        
        image: file?.$id 
          ? `${ENDPOINT}/storage/buckets/${DOCTOR_BUCKET_ID}/files/${file.$id}/view?project=${PROJECT_ID}` 
          : null,
        startTime: doctor.startTime,
        endTime: doctor.endTime,
        slotDuration: 30, 
      }
    );

    return parseStringify(newDoctor);
  } catch (error) {
    console.error("An error occurred while creating a new doctor:", error);
  }
};