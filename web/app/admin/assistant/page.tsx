import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { AssistantChat } from "@/components/admin/AssistantChat";

export const metadata: Metadata = { title: "העוזר החכם" };

export default function Page() {
  return (
    <>
      <AdminPageHeader title="העוזר החכם" description="שאלו את סוכן המנהל על ההכנסות והחשבוניות. התשובות מחושבות מהנתונים במערכת." />
      <div className="max-w-3xl rounded-xl border border-line bg-surface p-4 shadow-sm sm:p-6">
        <AssistantChat variant="full" />
      </div>
    </>
  );
}
