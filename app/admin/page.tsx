import { columns } from '@/components/table/columns';
import { DataTable } from '@/components/table/DataTable';
import StatCard from '@/components/ui/StatCard';
import LogoutButton from '@/components/ui/LogoutButton';
import { getRecentAppointmentList } from '@/lib/actions/appointment.actions';
import { checkAuthStatus } from '@/lib/actions/auth.actions';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const Admin = async () => {
  const appointments = await getRecentAppointmentList();
  const { admin } = await checkAuthStatus();

  return (
    <div className="mx-auto max-w-7xl flex flex-col space-y-14">
      <header className="admin-header">
        <Link href="/" className="cursor-pointer">
          <div className="flex gap-5 h-full items-center">
            <Image
              src="/assets/icons/logo-icon.svg"
              height={1000}
              width={1000}
              alt="patient"
              className="h-10 w-fit"
            />
            <h1 className="text-32-bold text-dark-700 xl:text-left">
              HealthOps
            </h1>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-16-semibold">Admin Dashboard</p>
            {admin && (
              <p className="text-12-regular text-dark-600">
                Welcome, {admin.name}
              </p>
            )}
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="admin-main">
        { }
        <section className="w-full flex items-center justify-between gap-4">
          <div className="space-y-4">
            <h1 className="header">Welcome 👋</h1>
            <p className="text-dark-700">Start the day with managing appointments</p>
          </div>

          { }
          <Link href="/admin/doctors">
            <Button className="shad-primary-btn">
              + Add Doctor
            </Button>
          </Link>
        </section>

        <section className='admin-stat'>
          <StatCard
            type="appointments"
            count={appointments.scheduledCount}
            label="Scheduled Appointments"
            icon="/assets/icons/appointments.svg"
          />

          <StatCard
            type="pending"
            count={appointments.pendingCount}
            label="Pending Appointments"
            icon="/assets/icons/pending.svg"
          />

          <StatCard
            type="cancelled"
            count={appointments.cancelledCount}
            label="Cancelled Appointments"
            icon="/assets/icons/cancelled.svg"
          />
        </section>

        <DataTable columns={columns} data={appointments.documents} />
      </main>
    </div>
  );
}

export default Admin;