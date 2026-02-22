"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DocumentSelector,
  DynamicForm,
  DocumentPreview,
  TipsCard,
} from "@/components/document";
import { Case, DocumentType, DocumentFormData, CASE_TYPE_CONFIG } from "@/lib/types";
import { useDocumentStore } from "@/lib/store";
import { EmptyState } from "@/components/shared/empty-state";

export default function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDocumentType, setSelectedDocumentType] = useState<DocumentType | null>(null);
  const [generatedContent, setGeneratedContent] = useState("");
  
  const { formData, updateFormData, resetForm } = useDocumentStore();

  useEffect(() => {
    fetchCase();
    return () => resetForm();
  }, [resolvedParams.id]);

  const fetchCase = async () => {
    try {
      const response = await fetch(`/api/cases/${resolvedParams.id}`);
      if (response.ok) {
        const data = await response.json();
        setCaseData(data);
        
        // 自动填充表单
        updateFormData({
          employeeName: data.employeeName,
          employeeId: data.employeeId,
          department: data.department || "",
          position: data.position || "",
        });
      }
    } catch (error) {
      console.error("Failed to fetch case:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDocument = async () => {
    if (!selectedDocumentType) return;

    try {
      const response = await fetch("/api/generate-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType: selectedDocumentType,
          formData,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedContent(data.content);
      }
    } catch (error) {
      console.error("Failed to generate document:", error);
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">加载中...</div>;
  }

  if (!caseData) {
    return (
      <EmptyState
        title="案件不存在"
        description="该案件可能已被删除"
        action={{
          label: "返回首页",
          onClick: () => window.location.href = "/",
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/cases/${caseData.id}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">生成法律文书</h1>
            <p className="text-muted-foreground">
              {caseData.title} · {CASE_TYPE_CONFIG[caseData.type].label}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 左侧：文书选择和表单 */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">选择文书类型</CardTitle>
            </CardHeader>
            <CardContent>
              <DocumentSelector
                selectedType={selectedDocumentType}
                onSelect={setSelectedDocumentType}
                caseType={caseData.type}
              />
            </CardContent>
          </Card>

          {selectedDocumentType && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">填写表单</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <DynamicForm
                  documentType={selectedDocumentType}
                  formData={formData}
                  onChange={updateFormData}
                />
                <Button
                  className="w-full"
                  onClick={handleGenerateDocument}
                  disabled={!formData.violationFacts || !formData.legalBasis}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  生成文书
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* 中间：文书预览 */}
        <div className="lg:col-span-1">
          <DocumentPreview
            documentType={selectedDocumentType || "TERMINATION_NOTICE"}
            content={generatedContent}
          />
        </div>

        {/* 右侧：操作贴士 */}
        <div>
          {selectedDocumentType && <TipsCard documentType={selectedDocumentType} />}
        </div>
      </div>
    </div>
  );
}
