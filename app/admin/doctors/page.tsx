import Image from "next/image";
import Link from "next/link";
import DoctorForm from "@/components/forms/DoctorForm";

const NewDoctor = () => {
  return (
    <div className="flex h-screen max-h-screen">
      <section className="remove-scrollbar container my-auto">
        <div className="sub-container max-w-215">
          <Link href="/admin" className="cursor-pointer">
            <div className="flex items-center gap-2 mb-10">
              <Image
                src="/assets/icons/logo-icon.svg"
                height={1000}
                width={1000}
                alt="logo"
                className="h-10 w-fit"
              />
              <h1 className="text-24-bold text-dark-700">HealthOps</h1>
            </div>
          </Link>

          <DoctorForm />

          <p className="copyright py-12">&copy; 2026 HealthOps</p>
        </div>
      </section>

      <Image
        src="/assets/images/register-img.png"
        height={1000}
        width={1000}
        alt="doctor"
        className="side-img max-w-97.5"
      />
    </div>
  );
};

export default NewDoctor;
