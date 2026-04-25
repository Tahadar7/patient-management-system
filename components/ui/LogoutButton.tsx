"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/lib/actions/auth.actions";
import { Button } from "./button";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  return (
    <Button onClick={handleLogout} className="shad-danger-btn">
      Logout
    </Button>
  );
}
