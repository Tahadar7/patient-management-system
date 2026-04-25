import Image from "next/image";
import { redirect } from "next/navigation";

import RegisterForm from "@/components/forms/RegisterForm";
import { getPatient, getUser } from "@/lib/actions/patient.actions";
import Link from "next/link";

const Register = async (props: { params: Promise<{ userId: string }> }) => {
  const params = await props.params; 
  const { userId } = params;

  const user = await getUser(userId);
  const patient = await getPatient(userId);

  if (patient) redirect(`/patients/${userId}/dashboard`);

  return (
    <div className="flex h-screen max-h-screen">
      <section className="remove-scrollbar container">
        <div className="sub-container max-w-215 flex-1 flex-col py-10">
          <Link href="/">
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

          <RegisterForm user={user} />

          <p className="copyright py-12">© 2026 HealthOps</p>
        </div>
      </section>

      <Image
        src="/assets/images/register-img.png"
        height={1000}
        width={1000}
        alt="patient"
        className="side-img max-w-97.5"
      />
    </div>
  );
};

export default Register;
