import { NextRequest, NextResponse } from "next/server";
import { getAllCases, createCase, initStorage } from "@/lib/md-storage";
import { CaseType } from "@/lib/types";

// 初始化存储
initStorage();

// GET /api/cases - 获取所有案件
export async function GET() {
  try {
    const cases = getAllCases();
    return NextResponse.json(cases);
  } catch (error) {
    console.error("Error fetching cases:", error);
    return NextResponse.json({ error: "获取案件列表失败" }, { status: 500 });
  }
}

// POST /api/cases - 创建新案件
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { type, title, employeeName, employeeId, department, position } = body;
    
    if (!type || !employeeName || !employeeId) {
      return NextResponse.json(
        { error: "缺少必填字段" },
        { status: 400 }
      );
    }

    const newCase = createCase({
      type: type as CaseType,
      title: title || `${employeeName}的案件`,
      employeeName,
      employeeId,
      department,
      position,
      status: "DRAFT",
      description: "",
    });

    return NextResponse.json(newCase);
  } catch (error) {
    console.error("Error creating case:", error);
    return NextResponse.json({ error: "创建案件失败" }, { status: 500 });
  }
}
