"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  AlertTriangle, 
  UserX, 
  UserMinus, 
  Activity,
  ArrowLeft,
  ArrowRight,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useWizardStore } from "@/lib/store";
import { CaseType, CASE_TYPE_CONFIG } from "@/lib/types";
import { EvidenceUpload } from "./evidence-upload";
import { cn } from "@/lib/utils";

const caseTypeIcons: Record<CaseType, React.ElementType> = {
  SERIOUS_VIOLATION: AlertTriangle,
  INCOMPETENCE: UserX,
  PROBATION_FAIL: UserMinus,
  MEDICAL_PERIOD: Activity,
};

const steps = [
  { id: 1, name: "选择类型", description: "选择案件类型" },
  { id: 2, name: "上传证据", description: "上传相关证据文件" },
  { id: 3, name: "确认创建", description: "确认并创建案件" },
];

interface CaseWizardProps {
  onSubmit: (data: { 
    type: CaseType; 
    title: string; 
    employeeName: string; 
    employeeId: string;
    department?: string;
    position?: string;
  }) => void;
}

export function CaseWizard({ onSubmit }: CaseWizardProps) {
  const router = useRouter();
  const { currentStep, selectedCaseType, uploadedFiles, setStep, nextStep, prevStep, setCaseType, reset } = useWizardStore();
  
  const [title, setTitle] = useState("");
  const [employeeName, setEmployeeName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");

  const progress = (currentStep / steps.length) * 100;

  const handleSubmit = () => {
    if (!selectedCaseType) return;
    
    onSubmit({
      type: selectedCaseType,
      title: title || `${employeeName} - ${CASE_TYPE_CONFIG[selectedCaseType].label}`,
      employeeName,
      employeeId,
      department,
      position,
    });
    
    reset();
    router.push("/");
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return selectedCaseType !== null;
      case 2:
        return true; // 允许不上传证据直接创建
      case 3:
        return title.trim() !== "" && employeeName.trim() !== "" && employeeId.trim() !== "";
      default:
        return false;
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Progress */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
                    currentStep > step.id
                      ? "bg-primary text-primary-foreground"
                      : currentStep === step.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium">{step.name}</p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "mx-4 h-0.5 w-12",
                    currentStep > step.id ? "bg-primary" : "bg-muted"
                  )}
                />
              )}
            </div>
          ))}
        </div>
        <Progress value={progress} />
      </div>

      {/* Step Content */}
      <div className="min-h-[400px]">
        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">选择案件类型</h2>
            <p className="text-sm text-muted-foreground">
              请选择要创建的案件类型，这将影响证据清单和文书模板
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {(Object.entries(CASE_TYPE_CONFIG) as [CaseType, typeof CASE_TYPE_CONFIG[CaseType]][]).map(([type, config]) => {
                const Icon = caseTypeIcons[type];
                return (
                  <Card
                    key={type}
                    className={cn(
                      "cursor-pointer transition-all hover:border-primary",
                      selectedCaseType === type && "border-primary bg-primary/5"
                    )}
                    onClick={() => setCaseType(type)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                          <Icon className="h-5 w-5" />
                        </div>
                        <CardTitle className="text-base">{config.label}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>{config.description}</CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">上传证据文件</h2>
            <p className="text-sm text-muted-foreground">
              上传与案件相关的证据文件，支持图片、PDF、文本、音频等格式
            </p>
            <EvidenceUpload />
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">确认案件信息</h2>
              <p className="text-sm text-muted-foreground">
                请填写案件基本信息并确认创建
              </p>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="title">案件标题 *</Label>
                <Input
                  id="title"
                  placeholder="请输入案件标题"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="employeeName">员工姓名 *</Label>
                  <Input
                    id="employeeName"
                    placeholder="请输入员工姓名"
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="employeeId">员工编号 *</Label>
                  <Input
                    id="employeeId"
                    placeholder="请输入员工编号"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="department">部门</Label>
                  <Input
                    id="department"
                    placeholder="请输入部门名称"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="position">职位</Label>
                  <Input
                    id="position"
                    placeholder="请输入职位名称"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                  />
                </div>
              </div>

              <div className="rounded-lg bg-muted p-4">
                <h4 className="font-medium mb-2">案件类型</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedCaseType && CASE_TYPE_CONFIG[selectedCaseType].label}
                </p>
                
                <h4 className="font-medium mt-4 mb-2">已上传证据</h4>
                <p className="text-sm text-muted-foreground">
                  {uploadedFiles.length} 个文件
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t pt-4">
        <Button
          variant="outline"
          onClick={() => {
            if (currentStep === 1) {
              router.push("/");
            } else {
              prevStep();
            }
          }}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {currentStep === 1 ? "取消" : "上一步"}
        </Button>

        {currentStep < 3 ? (
          <Button onClick={nextStep} disabled={!canProceed()}>
            下一步
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={!canProceed()}>
            创建案件
            <Check className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
