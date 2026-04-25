"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createAppointment,
  updateAppointment,
  getDoctors,
  getDoctorAppointments,
} from "@/lib/actions/appointment.actions";
import { getAppointmentSchema } from "@/lib/validation";
import { Appointment } from "@/types/appwrite.types";
import { FormFieldType } from "../forms/PatientForm";
import "react-datepicker/dist/react-datepicker.css";

import SubmitButton from "@/components/ui/SubmitButton";
import { Form } from "../ui/form";
import CustomFormField from "../ui/CustomFormField";

export const AppointmentForm = ({
  userId,
  patientId,
  type = "create",
  appointment,
  setOpen,
}: {
  userId: string;
  patientId: string;
  type: "create" | "schedule" | "cancel";
  appointment?: Appointment;
  setOpen?: Dispatch<SetStateAction<boolean>>;
}) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [doctors, setDoctors] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<Date[]>([]);

  const AppointmentFormValidation = getAppointmentSchema(type);

  const form = useForm<z.infer<typeof AppointmentFormValidation>>({
    resolver: zodResolver(AppointmentFormValidation),
    defaultValues: {
      primaryPhysician: appointment ? appointment?.primaryPhysician : "",
      schedule: appointment ? new Date(appointment?.schedule!) : new Date(),
      reason: appointment ? appointment.reason : "",
      note: appointment?.note || "",
      cancellationReason: appointment?.cancellationReason || "",
    },
  });

  useEffect(() => {
    const fetchDoctors = async () => {
      const doctorList = await getDoctors();
      if (doctorList) setDoctors(doctorList);
    };
    fetchDoctors();
  }, []);

  const selectedDoctorId = form.watch("primaryPhysician");
  const selectedDate = form.watch("schedule");

  useEffect(() => {
    const calculateSlots = async () => {
      if (!selectedDoctorId || !selectedDate) {
        setAvailableSlots([]);
        return;
      }

      const doctor = doctors.find((doc) => doc.$id === selectedDoctorId);
      if (!doctor) return;

      const existingAppointments = await getDoctorAppointments(
        selectedDoctorId
      );

      const [startHour, startMin] = doctor.startTime.split(":").map(Number);
      const [endHour, endMin] = doctor.endTime.split(":").map(Number);

      const bookedSlotStrings = new Set();
      existingAppointments.forEach((appt: any) => {
        if (appointment && appt.$id === appointment.$id) return;

        const apptDate = new Date(appt.schedule);
        const signature = `${apptDate.getDate()}-${apptDate.getMonth()}-${apptDate.getFullYear()}-${apptDate.getHours()}-${apptDate.getMinutes()}`;
        bookedSlotStrings.add(signature);
      });

      const baseDate = new Date(selectedDate);
      baseDate.setSeconds(0);
      baseDate.setMilliseconds(0);

      let currentTime = new Date(baseDate);
      currentTime.setHours(startHour, startMin, 0, 0);

      const endTimeDate = new Date(baseDate);
      endTimeDate.setHours(endHour, endMin, 0, 0);

      const possibleSlots: Date[] = [];

      while (currentTime < endTimeDate) {
        const currentSignature = `${currentTime.getDate()}-${currentTime.getMonth()}-${currentTime.getFullYear()}-${currentTime.getHours()}-${currentTime.getMinutes()}`;

        if (!bookedSlotStrings.has(currentSignature)) {
          possibleSlots.push(new Date(currentTime));
        }

        currentTime.setMinutes(
          currentTime.getMinutes() + (doctor.slotDuration || 30)
        );
        currentTime = new Date(currentTime);
      }

      setAvailableSlots(possibleSlots);
    };

    calculateSlots();
  }, [selectedDoctorId, selectedDate, doctors, appointment]);

  const onSubmit = async (
    values: z.infer<typeof AppointmentFormValidation>
  ) => {
    setIsLoading(true);

    let status;
    switch (type) {
      case "schedule":
        status = "scheduled";
        break;
      case "cancel":
        status = "cancelled";
        break;
      default:
        status = "pending";
    }

    try {
      if (type === "create" && patientId) {
        const appointmentData = {
          userId,
          patient: patientId,
          primaryPhysician: values.primaryPhysician,
          schedule: new Date(values.schedule),
          reason: values.reason!,
          status: status as Status,
          note: values.note,
        };

        const newAppointment = await createAppointment(appointmentData);

        if (newAppointment) {
          form.reset();
          router.push(
            `/patients/${userId}/new-appointment/success?appointmentId=${newAppointment.$id}`
          );
        }
      } else {
        const appointmentToUpdate = {
          userId,
          appointmentId: appointment?.$id!,
          appointment: {
            primaryPhysician: values.primaryPhysician,
            schedule: new Date(values.schedule),
            status: status as Status,
            cancellationReason: values.cancellationReason,
          },
          type,
        };

        await updateAppointment(appointmentToUpdate);

        setOpen && setOpen(false);
        form.reset();
      }
    } catch (error) {
      console.log(error);
    }
    setIsLoading(false);
  };

  let buttonLabel;
  switch (type) {
    case "cancel":
      buttonLabel = "Cancel Appointment";
      break;
    case "schedule":
      buttonLabel = "Schedule Appointment";
      break;
    default:
      buttonLabel = "Submit Appointment";
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 space-y-6">
        {type === "create" && (
          <section className="mb-12 space-y-4">
            <h1 className="header">New Appointment</h1>
            <p className="text-dark-700">
              Request a new appointment in 10 seconds.
            </p>
          </section>
        )}

        {type !== "cancel" && (
          <>
            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="primaryPhysician"
              label="Doctor"
              placeholder="Select a doctor"
            >
              {doctors.map((doctor) => (
                <SelectItem key={doctor.$id} value={doctor.$id}>
                  <div className="flex cursor-pointer items-center gap-2">
                    <Image
                      src={doctor.image || "/assets/images/dr-green.png"}
                      width={32}
                      height={32}
                      alt="doctor"
                      className="rounded-full border border-dark-500"
                    />
                    <p>{doctor.name}</p>
                  </div>
                </SelectItem>
              ))}
            </CustomFormField>

            <div className="flex flex-col gap-6 xl:flex-row">
              <CustomFormField
                fieldType={FormFieldType.DATE_PICKER}
                control={form.control}
                name="schedule"
                label="Expected appointment date"
                showTimeSelect={false}
                dateFormat="MM/dd/yyyy"
                disabled={!selectedDoctorId}
              />

              <CustomFormField
                fieldType={FormFieldType.SKELETON}
                control={form.control}
                name="schedule"
                label="Available Time Slot"
                renderSkeleton={(field) => {
                  const currentFieldValue = field.value;
                  
                  return (
                    <Select
                      disabled={!selectedDoctorId || availableSlots.length === 0}
                      onValueChange={(value) => {
                        try {
                          const selectedSlot = new Date(value);
                          
                          if (isNaN(selectedSlot.getTime())) {
                            console.error("Invalid date selected");
                            return;
                          }
                          
                          const currentDate = currentFieldValue instanceof Date && !isNaN(currentFieldValue.getTime())
                            ? currentFieldValue
                            : new Date(selectedDate);
                          
                          const finalDateTime = new Date(selectedSlot);
                          finalDateTime.setFullYear(currentDate.getFullYear());
                          finalDateTime.setMonth(currentDate.getMonth());
                          finalDateTime.setDate(currentDate.getDate());
                          
                          field.onChange(finalDateTime);
                        } catch (error) {
                          console.error("Error setting time slot:", error);
                        }
                      }}
                      value={
                        currentFieldValue instanceof Date && !isNaN(currentFieldValue.getTime())
                          ? currentFieldValue.toISOString()
                          : ""
                      }
                    >
                      <SelectTrigger className="shad-select-trigger w-full">
                        <SelectValue placeholder="Select a time" />
                      </SelectTrigger>
                      <SelectContent className="shad-select-content ">
                        {availableSlots.length === 0 ? (
                          <SelectItem value="empty" disabled>
                            {selectedDoctorId ? "No slots available" : "Select a doctor first"}
                          </SelectItem>
                        ) : (
                          availableSlots.map((slot) => (
                            <SelectItem
                              key={slot.toISOString()}
                              value={slot.toISOString()}
                            >
                              {slot.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
            </div>

            <div
              className={`flex flex-col gap-6  ${
                type === "create" && "xl:flex-row"
              }`}
            >
              <CustomFormField
                fieldType={FormFieldType.TEXTAREA}
                control={form.control}
                name="reason"
                label="Appointment reason"
                placeholder="Annual monthly check-up"
                disabled={type === "schedule"}
              />

              <CustomFormField
                fieldType={FormFieldType.TEXTAREA}
                control={form.control}
                name="note"
                label="Comments/notes"
                placeholder="Prefer afternoon appointments, if possible"
                disabled={type === "schedule"}
              />
            </div>
          </>
        )}

        {type === "cancel" && (
          <CustomFormField
            fieldType={FormFieldType.TEXTAREA}
            control={form.control}
            name="cancellationReason"
            label="Reason for cancellation"
            placeholder="Urgent meeting came up"
          />
        )}

        <SubmitButton
          isLoading={isLoading}
          className={`${
            type === "cancel" ? "shad-danger-btn" : "shad-primary-btn"
          } w-full`}
        >
          {buttonLabel}
        </SubmitButton>
      </form>
    </Form>
  );
};