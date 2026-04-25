import Image from "next/image";

import { AppointmentForm } from "@/components/forms/AppointmentForm";
import { getPatient } from "@/lib/actions/patient.actions";
import Link from "next/link";

const Appointment = async (props: { params: Promise<{ userId: string }> }) => {
  
  const params = await props.params;
  const { userId } = params;
  const patient = await getPatient(userId);

  return (
    <div className="flex h-screen max-h-screen">
      <section className="remove-scrollbar container my-auto">
        <div className="sub-container max-w-215 flex-1 justify-between">
          <Link href={`/patients/${userId}/dashboard`}>
          <div className="flex gap-5">
                      <Image
                      src="/assets/icons/logo-icon.svg"
                      height={1000}
                      width={1000}
                      alt="patient"
                      className="mb-12 h-10 w-fit"
                    />
                      <h1 className="text-32-bold text-dark-700 xl:text-left">
                        HealthOps
                      </h1>
                    </div>
          </Link>

          <AppointmentForm
            patientId={patient?.$id}
            userId={userId}
            type="create"
          />

          <p className="copyright mt-10 py-12">© 2026 HealthOps</p>
        </div>
      </section>

      <Image
        src="/assets/images/appointment-img.png"
        height={1500}
        width={1500}
        alt="appointment"
        className="side-img max-w-97.5 bg-bottom"
      />
    </div>
  );
};

export default Appointment;