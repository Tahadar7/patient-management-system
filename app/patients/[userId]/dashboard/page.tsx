import { redirect } from 'next/navigation';
import { getPatient } from '@/lib/actions/patient.actions';
import { getPatientAppointments } from '@/lib/actions/appointment.actions';
import PatientDashboard from '@/components/PatientDashboard';

const PatientPage = async (props: { params: Promise<{ userId: string }> }) => {
  const params = await props.params;
  const { userId } = params;

  try {

    const patient = await getPatient(userId);

    if (!patient) {

      redirect(`/patients/${userId}/register`);
    }


    const appointments = await getPatientAppointments(patient.$id);


    return (
      <PatientDashboard
        patient={patient}
        appointments={appointments}
        userId={userId}
      />
    );

  } catch (error) {

    console.error("Error loading patient dashboard:", error);
    redirect(`/patients/${userId}/register`);
  }
};

export default PatientPage;