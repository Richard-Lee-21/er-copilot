"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DocumentFormData, DocumentType } from "@/lib/types";

interface DynamicFormProps {
  documentType: DocumentType;
  formData: DocumentFormData;
  onChange: (data: Partial<DocumentFormData>) => void;
}

export function DynamicForm({ documentType, formData, onChange }: DynamicFormProps) {
  // 根据文书类型显示不同字段
  const showEffectiveDate = documentType === "TERMINATION_NOTICE";
  const showProbationFields = documentType === "PROBATION_NOTICE";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="employeeName">员工姓名 *</Label>
          <Input
            id="employeeName"
            value={formData.employeeName}
            onChange={(e) => onChange({ employeeName: e.target.value })}
            placeholder="请输入员工姓名"
          />
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="employeeId">员工编号 *</Label>
          <Input
            id="employeeId"
            value={formData.employeeId}
            onChange={(e) => onChange({ employeeId: e.target.value })}
            placeholder="请输入员工编号"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="department">部门</Label>
          <Input
            id="department"
            value={formData.department || ""}
            onChange={(e) => onChange({ department: e.target.value })}
            placeholder="请输入部门名称"
          />
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="position">职位</Label>
          <Input
            id="position"
            value={formData.position || ""}
            onChange={(e) => onChange({ position: e.target.value })}
            placeholder="请输入职位名称"
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="violationFacts">违纪事实/主要事项 *</Label>
        <Textarea
          id="violationFacts"
          value={formData.violationFacts}
          onChange={(e) => onChange({ violationFacts: e.target.value })}
          placeholder="请详细描述违纪事实或主要事项..."
          rows={4}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="legalBasis">法律依据/条款 *</Label>
        <Textarea
          id="legalBasis"
          value={formData.legalBasis}
          onChange={(e) => onChange({ legalBasis: e.target.value })}
          placeholder="请输入法律依据或公司制度条款..."
          rows={2}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="decisionDate">决定日期 *</Label>
          <Input
            id="decisionDate"
            type="date"
            value={formData.decisionDate}
            onChange={(e) => onChange({ decisionDate: e.target.value })}
          />
        </div>

        {showEffectiveDate && (
          <div className="grid gap-2">
            <Label htmlFor="effectiveDate">生效日期</Label>
            <Input
              id="effectiveDate"
              type="date"
              value={formData.effectiveDate || ""}
              onChange={(e) => onChange({ effectiveDate: e.target.value })}
            />
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="additionalNotes">备注说明</Label>
        <Textarea
          id="additionalNotes"
          value={formData.additionalNotes || ""}
          onChange={(e) => onChange({ additionalNotes: e.target.value })}
          placeholder="其他需要说明的事项..."
          rows={2}
        />
      </div>
    </div>
  );
}
