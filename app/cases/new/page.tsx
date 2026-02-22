"use client";

import { useRouter } from "next/navigation";
import { CaseWizard } from "@/components/case";
import { CaseType } from "@/lib/types";

export default function NewCasePage() {
  const router = useRouter();

  const handleSubmit = async (data: {
    type: CaseType;
    title: string;
    employeeName: string;
    employeeId: string;
    department?: string;
    position?: string;
  }) => {
    try {
      const response = await fetch("/api/cases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const newCase = await response.json();
        router.push(`/cases/${newCase.id}`);
      }
    } catch (error) {
      console.error("Failed to create case:", error);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">创建新案件</h1>
        <p className="text-muted-foreground">按步骤创建员工关系案件</p>
      </div>
      <CaseWizard onSubmit={handleSubmit} />
    </div>
  );
}
