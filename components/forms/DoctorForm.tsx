"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Form, FormControl } from "@/components/ui/form";
import { SelectItem } from "@/components/ui/select"; 
import { DoctorFormValidation } from "@/lib/validation";
import { createDoctor } from "@/lib/actions/appointment.actions";
import CustomFormField from "../ui/CustomFormField";
import SubmitButton from "../ui/SubmitButton";
import { FormFieldType } from "./PatientForm";
import { FileUploader } from "@/components/FileUploader";

const DOCTOR_TIMES = [
  "07:00",
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
];

const DoctorForm = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof DoctorFormValidation>>({
    resolver: zodResolver(DoctorFormValidation),
    defaultValues: {
      name: "",
      startTime: "09:00", 
      endTime: "17:00",
      image: [],
    },
  });

  const onSubmit = async (values: z.infer<typeof DoctorFormValidation>) => {
    setIsLoading(true);

    let formData;
    if (values.image && values.image.length > 0) {
      const blobFile = new Blob([values.image[0]], {
        type: values.image[0].type,
      });

      formData = new FormData();
      formData.append("blobFile", blobFile);
      formData.append("fileName", values.image[0].name);
    }

    try {
      const doctorData = {
        name: values.name,
        image: formData,
        startTime: values.startTime,
        endTime: values.endTime,
      };

      
      const newDoctor = await createDoctor(doctorData);

      if (newDoctor) {
        router.push("/admin");
      }
    } catch (error) {
      console.log(error);
    }

    setIsLoading(false);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-12 flex-1"
      >
        <section className="space-y-4">
          <h1 className="header">New Doctor</h1>
          <p className="text-dark-700">Add a new physician to the network.</p>
        </section>

        <section className="space-y-6">
          <div className="mb-9 space-y-1">
            <h2 className="sub-header">Basic Information</h2>
          </div>

          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="name"
            label="Doctor Name"
            placeholder="Dr. Adam Smith"
            iconSrc="/assets/icons/user.svg"
            iconAlt="user"
          />

          {}
          <div className="flex flex-col gap-6 xl:flex-row">
            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="startTime"
              label="Start Time"
              placeholder="Select start time"
            >
              {DOCTOR_TIMES.map((time) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
            </CustomFormField>

            <CustomFormField
              fieldType={FormFieldType.SELECT}
              control={form.control}
              name="endTime"
              label="End Time"
              placeholder="Select end time"
            >
              {DOCTOR_TIMES.map((time) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
            </CustomFormField>
          </div>

          <CustomFormField
            fieldType={FormFieldType.SKELETON}
            control={form.control}
            name="image"
            label="Doctor's Photo"
            renderSkeleton={(field) => (
              <FormControl>
                <FileUploader files={field.value} onChange={field.onChange} />
              </FormControl>
            )}
          />
        </section>

        <SubmitButton isLoading={isLoading}>Add Doctor</SubmitButton>
      </form>
    </Form>
  );
};

export default DoctorForm;
