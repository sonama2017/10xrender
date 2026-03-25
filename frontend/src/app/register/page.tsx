import { AuthForm } from "@/components/auth/AuthForm";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 pb-16 pt-28 md:px-10">
      <AuthForm mode="register" />
    </div>
  );
}