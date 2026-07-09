import type { Metadata } from "next";
import { SignupForm } from "@/components/account/signup-form";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignupPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-16">
      <SignupForm />
    </div>
  );
}
