import { NextRequest, NextResponse } from "next/server";
import { DocumentType, DOCUMENT_TYPE_CONFIG, DocumentFormData } from "@/lib/types";

// POST /api/generate-document - 生成法律文书
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documentType, formData } = body as {
      documentType: DocumentType;
      formData: DocumentFormData;
    };

    if (!documentType || !formData) {
      return NextResponse.json(
        { error: "缺少必填字段" },
        { status: 400 }
      );
    }

    // 获取文书模板
    const template = DOCUMENT_TYPE_CONFIG[documentType].template;
    
    // 替换模板中的占位符
    let content = template;
    
    // 基本替换
    content = content.replace(/\{\{employeeName\}\}/g, formData.employeeName || "___");
    content = content.replace(/\{\{employeeId\}\}/g, formData.employeeId || "___");
    content = content.replace(/\{\{department\}\}/g, formData.department || "___");
    content = content.replace(/\{\{position\}\}/g, formData.position || "___");
    content = content.replace(/\{\{violationFacts\}\}/g, formData.violationFacts || "___");
    content = content.replace(/\{\{legalBasis\}\}/g, formData.legalBasis || "___");
    content = content.replace(/\{\{decisionDate\}\}/g, formData.decisionDate || new Date().toISOString().split("T")[0]);
    content = content.replace(/\{\{effectiveDays\}\}/g, "7");
    content = content.replace(/\{\{companyName\}\}/g, "某某有限公司");
    
    // 特定文书类型的替换
    if (documentType === "PROBATION_NOTICE") {
      content = content.replace(/\{\{joinDate\}\}/g, "入职日期");
      content = content.replace(/\{\{probationEndDate\}\}/g, "试用期结束日期");
    }
    
    if (documentType === "RESPONSE_LETTER") {
      content = content.replace(/\{\{appealDate\}\}/g, "申诉日期");
      content = content.replace(/\{\{responseContent\}\}/g, formData.additionalNotes || "经核实，公司的处理决定符合相关规定。");
    }
    
    if (documentType === "WARNING_LETTER") {
      content = content.replace(/\{\{ruleNumber\}\}/g, "X.X");
    }

    // 模拟 AI 生成延迟
    await new Promise(resolve => setTimeout(resolve, 500));

    return NextResponse.json({ content });
  } catch (error) {
    console.error("Error generating document:", error);
    return NextResponse.json({ error: "生成文书失败" }, { status: 500 });
  }
}
