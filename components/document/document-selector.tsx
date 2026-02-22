"use client";

import { FileText, AlertTriangle, Mail, UserMinus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DocumentType, DOCUMENT_TYPE_CONFIG } from "@/lib/types";
import { cn } from "@/lib/utils";

const documentIcons: Record<DocumentType, React.ElementType> = {
  TERMINATION_NOTICE: AlertTriangle,
  WARNING_LETTER: FileText,
  RESPONSE_LETTER: Mail,
  PROBATION_NOTICE: UserMinus,
};

interface DocumentSelectorProps {
  selectedType: DocumentType | null;
  onSelect: (type: DocumentType) => void;
  caseType?: string;
}

export function DocumentSelector({ selectedType, onSelect, caseType }: DocumentSelectorProps) {
  // 根据案件类型推荐文书
  const recommendedTypes: DocumentType[] = caseType === "SERIOUS_VIOLATION"
    ? ["TERMINATION_NOTICE", "WARNING_LETTER"]
    : caseType === "PROBATION_FAIL"
    ? ["PROBATION_NOTICE"]
    : caseType === "INCOMPETENCE"
    ? ["WARNING_LETTER", "TERMINATION_NOTICE"]
    : ["RESPONSE_LETTER"];

  return (
    <div className="space-y-4">
      <h3 className="font-medium">选择文书类型</h3>
      <div className="grid gap-3">
        {(Object.entries(DOCUMENT_TYPE_CONFIG) as [DocumentType, typeof DOCUMENT_TYPE_CONFIG[DocumentType]][]).map(([type, config]) => {
          const Icon = documentIcons[type];
          const isRecommended = recommendedTypes.includes(type);
          
          return (
            <Card
              key={type}
              className={cn(
                "cursor-pointer transition-all hover:border-primary",
                selectedType === type && "border-primary bg-primary/5"
              )}
              onClick={() => onSelect(type)}
            >
              <CardHeader className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-sm">{config.label}</CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {config.description}
                      </CardDescription>
                    </div>
                  </div>
                  {isRecommended && (
                    <span className="text-xs text-primary font-medium">推荐</span>
                  )}
                </div>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
