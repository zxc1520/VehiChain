import type { Metadata } from "next";
import Navbar from "@/app/components/Navbar";
import RoleRequestForm from "@/app/components/RoleRequestForm";

export const metadata: Metadata = {
  title: "Register as a Partner | VehiChain",
};

export default function RegisterPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-5 pb-20 pt-12">
        <RoleRequestForm />
      </main>
    </>
  );
}
