import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface PatientDashboardProps {
  patient: any;
  appointments: any[];
  userId: string;
}

const PatientDashboard = ({ patient, appointments, userId }: PatientDashboardProps) => {
  const hasAppointments = appointments && appointments.length > 0;


  const scheduledAppointments = appointments?.filter(apt => apt.status === 'scheduled') || [];
  const pendingAppointments = appointments?.filter(apt => apt.status === 'pending') || [];
  const cancelledAppointments = appointments?.filter(apt => apt.status === 'cancelled') || [];

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-dark-300 px-4 py-10">
      <div className="w-full max-w-4xl">
        { }
        <Link href="/" className="flex justify-center mb-8">
          <div className="flex gap-3 items-center">
            <Image
              src="/assets/icons/logo-icon.svg"
              height={40}
              width={40}
              alt="logo"
              className="h-10 w-10"
            />
            <h1 className="text-32-bold text-dark-700">
              HealthOps
            </h1>
          </div>
        </Link>

        { }
        <div className="mb-10 text-center">
          <h2 className="header text-dark-700 mb-2">Welcome back, {patient?.name}! 👋</h2>
          <p className="text-dark-700">
            {hasAppointments
              ? 'Here are your appointments'
              : 'You haven\'t booked any appointments yet'}
          </p>
        </div>

        { }
        {!hasAppointments && (
          <div className="flex flex-col items-center justify-center py-16 px-8 bg-dark-500 rounded-3xl shadow-lg">
            <Image
              src="/assets/icons/appointments.svg"
              height={100}
              width={100}
              alt="no appointments"
              className="mb-8 opacity-50"
            />
            <h3 className="text-28-bold text-dark-700 mb-4">No Appointments Yet</h3>
            <p className="text-dark-600 text-center mb-8 max-w-md">
              Book your first appointment to get started with your healthcare journey
            </p>
            <Link
              href={`/patients/${userId}/new-appointment`}
              className="bg-green-500 hover:bg-green-800 text-dark-700 hover:text-dark-200 font-semibold px-8 py-4 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-3"
            >
              <Image
                src="/assets/icons/appointments.svg"
                height={24}
                width={24}
                alt="book"
                className="brightness-0 invert"
              />
              Book Appointment Now
            </Link>
          </div>
        )}

        { }
        {hasAppointments && (
          <div className="space-y-8">
            { }
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-dark-400 p-6 rounded-2xl text-center shadow-[0_5px_15px_2px_var(--color-dark-500)] hover:scale-105 transform transition-all duration-200">
                <p className="text-dark-600 text-sm mb-2">Scheduled</p>
                <p className="text-36-bold text-green-500">{scheduledAppointments.length}</p>
              </div>
              <div className="bg-dark-400 p-6 rounded-2xl text-center shadow-[0_5px_15px_2px_var(--color-dark-500)] hover:scale-105 transform transition-all duration-200">
                <p className="text-dark-600 text-sm mb-2">Pending</p>
                <p className="text-36-bold text-blue-500">{pendingAppointments.length}</p>
              </div>
              <div className="bg-dark-400 p-6 rounded-2xl text-center shadow-[0_5px_15px_2px_var(--color-dark-500)] hover:scale-105 transform transition-all duration-200">
                <p className="text-dark-600 text-sm mb-2">Cancelled</p>
                <p className="text-36-bold text-red-500">{cancelledAppointments.length}</p>
              </div>
            </div>

            { }
            <div className="flex justify-center">
              <Link
                href={`/patients/${userId}/new-appointment`}
                className="bg-green-500 hover:bg-green-800 text-dark-700 font-semibold px-10 py-4 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-3 hover:scale-105 transform"
              >
                <Image
                  src="/assets/icons/appointments.svg"
                  height={24}
                  width={24}
                  alt="book"
                  className="brightness-0 invert"
                />
                Book New Appointment
              </Link>
            </div>

            { }
            <div className="space-y-6">
              <h3 className="text-24-bold text-dark-700 text-center mb-6">Your Appointments</h3>

              {appointments.map((appointment) => {

                const doctor = appointment.doctor;
                const doctorName = doctor?.name || appointment.primaryPhysician || 'TBA';
                const doctorImage = doctor?.image || '/assets/images/dr-green.png';

                return (
                  <div
                    key={appointment.$id}
                    className="bg-dark-400 p-6 rounded-2xl border-l-4 shadow-[0_5px_15px_4px_var(--color-dark-500)] hover:scale-105 transform transition-all duration-200"
                    style={{
                      borderLeftColor:
                        appointment.status === 'scheduled' ? '#22c55e' :
                          appointment.status === 'pending' ? '#3b82f6' :
                            '#ef4444'
                    }}
                  >
                    <div className="flex items-start gap-4">
                      { }
                      <div className="flex-shrink-0">
                        <Image
                          src={doctorImage}
                          width={64}
                          height={64}
                          alt={doctorName}
                          className="rounded-full border-2 border-dark-500 object-cover"
                        />
                      </div>

                      { }
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="text-18-semibold text-dark-700 mb-1">
                              {doctorName}
                            </p>
                            <p className="text-14-regular text-dark-600">
                              {new Date(appointment.schedule).toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                            <p className="text-14-regular text-dark-600">
                              {new Date(appointment.schedule).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <span
                            className={`px-4 py-2 rounded-full text-12-semibold ${appointment.status === 'scheduled'
                                ? 'bg-green-500/20 text-green-500'
                                : appointment.status === 'pending'
                                  ? 'bg-blue-500/20 text-blue-500'
                                  : 'bg-red-500/20 text-red-500'
                              }`}
                          >
                            {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                          </span>
                        </div>
                        {appointment.reason && (
                          <p className="text-14-regular text-dark-600 mt-2 bg-dark-300 p-3 rounded-lg">
                            <span className="font-semibold text-white">Reason:</span> {appointment.reason}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        { }
        <p className="text-center text-dark-700 mt-12 text-sm">© 2026 HealthOps</p>
      </div>
    </div>
  );
};

export default PatientDashboard;