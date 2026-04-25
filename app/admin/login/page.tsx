"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";


import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import CustomFormField from "@/components/ui/CustomFormField";
import { FormFieldType } from "@/components/forms/PatientForm";


import {
  verifyAdminCredentials,
  verifyOTP,
  resendOTP,
} from "@/lib/actions/auth.actions";

type AdminCredentialsForm = {
  email: string;
  password: string;
};

const AdminLogin = () => {
  const router = useRouter();


  const [step, setStep] = useState<"credentials" | "otp">("credentials");


  const [sessionId, setSessionId] = useState("");
  const [otp, setOtp] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);


  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentialsError, setCredentialsError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [emailForDisplay, setEmailForDisplay] = useState("");


  const credentialsForm = useForm<AdminCredentialsForm>({
    defaultValues: {
      email: "",
      password: "",
    },
  });


  useEffect(() => {
    if (step === "otp" && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [step, timeLeft]);


  const handleCredentialsSubmit = credentialsForm.handleSubmit(
    async ({ email, password }) => {

      if (!email || !password) {
        setCredentialsError("Both email and password are required.");
        return;
      }

      setCredentialsError("");
      setIsSubmitting(true);

      try {
        const result = await verifyAdminCredentials(email, password);

        if (result.success && result.sessionId) {
          setSessionId(result.sessionId);
          setEmailForDisplay(email);
          setStep("otp");
          setTimeLeft(60);
          setCanResend(false);
        } else {

          setCredentialsError(result.error || "Invalid email or password.");
        }
      } catch (error) {
        setCredentialsError("An error occurred. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  );


  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");
    setIsSubmitting(true);

    try {
      const result = await verifyOTP(sessionId, otp);

      if (result.success) {
        router.push("/admin");
      } else {
        setOtpError(result.error || "Invalid OTP.");
      }
    } catch (error) {
      setOtpError("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };


  const handleResendOTP = async () => {
    setOtpError("");
    setIsSubmitting(true);

    try {
      const result = await resendOTP(sessionId);

      if (result.success && result.sessionId) {
        setSessionId(result.sessionId);
        setTimeLeft(60);
        setCanResend(false);
        setOtp("");
      } else {
        setOtpError(result.error || "Failed to resend OTP.");
      }
    } catch (error) {
      setOtpError("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen max-h-screen">
      { }
      <section className="remove-scrollbar container my-auto">
        <div className="sub-container max-w-[496px]">
          { }
          <Link
            href="/"
            className="cursor-pointer mb-12 flex items-center gap-3"
          >
            <Image
              src="/assets/icons/logo-icon.svg"
              height={40}
              width={40}
              alt="logo"
              className="h-10 w-10"
            />
            <h1 className="text-32-bold text-dark-700">HealthOps</h1>
          </Link>

          {step === "credentials" ? (
            <>
              <h1 className="header mb-2">Admin Login</h1>
              <p className="text-dark-700 mb-6">
                Enter your admin credentials to continue.
              </p>

              { }
              <Form {...credentialsForm}>
                <form
                  onSubmit={handleCredentialsSubmit}
                  className="space-y-6"
                >
                  <CustomFormField
                    control={credentialsForm.control}
                    fieldType={FormFieldType.INPUT}
                    name="email"
                    label="Email"
                    placeholder="admin@healthops.com"
                    iconSrc="/assets/icons/email.svg"
                    iconAlt="email"
                  />

                  <CustomFormField
                    control={credentialsForm.control}
                    fieldType={FormFieldType.INPUT}
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    iconSrc="/assets/icons/lock.svg"
                    iconAlt="password"
                  />

                  {credentialsError && (
                    <p className="text-red-500 text-sm">{credentialsError}</p>
                  )}

                  <Button
                    type="submit"
                    className="shad-primary-btn w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Verifying..." : "Continue"}
                  </Button>
                </form>
              </Form>
            </>
          ) : (
            <>
              { }
              <h1 className="header mb-2">Enter OTP</h1>
              <p className="text-dark-700 mb-4">
                We&apos;ve sent a 6-digit code to{" "}
                <span className="font-semibold">{emailForDisplay}</span>
              </p>

              <div className="mb-6 flex items-center justify-between bg-dark-300 p-4 rounded-xl">
                <p className="text-14-medium">Time remaining:</p>
                <p
                  className={`text-24-bold ${timeLeft <= 10 ? "text-red-500" : "text-green-500"
                    }`}
                >
                  {timeLeft}s
                </p>
              </div>

              <form onSubmit={handleOTPSubmit} className="space-y-6">
                <div>
                  <label className="text-14-medium mb-2 block">
                    6-Digit OTP
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="shad-input text-center text-24-bold tracking-widest"
                    maxLength={6}
                    required
                    disabled={timeLeft === 0}
                  />
                </div>

                {otpError && (
                  <p className="text-red-500 text-sm">{otpError}</p>
                )}

                <Button
                  type="submit"
                  className="shad-primary-btn w-full"
                  disabled={isSubmitting || timeLeft === 0 || otp.length !== 6}
                >
                  {isSubmitting ? "Verifying..." : "Verify OTP"}
                </Button>

                <Button
                  type="button"
                  onClick={handleResendOTP}
                  className="shad-gray-btn w-full"
                  disabled={!canResend || isSubmitting}
                >
                  {canResend
                    ? "Resend OTP"
                    : `Resend available in ${timeLeft}s`}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setStep("credentials");
                    setOtp("");
                    setOtpError("");
                    setCredentialsError("");
                    setTimeLeft(60);
                    setCanResend(false);
                  }}
                >
                  Back to Login
                </Button>
              </form>
            </>
          )}
        </div>
      </section>

      { }
      <Image
        src="/assets/images/onboarding-img.png"
        height={1000}
        width={1000}
        alt="admin"
        className="side-img max-w-[50%]"
      />
    </div>
  );
};

export default AdminLogin;