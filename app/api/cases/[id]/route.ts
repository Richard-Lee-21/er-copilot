import { NextRequest, NextResponse } from "next/server";
import { getCaseById, updateCase, deleteCase, initStorage } from "@/lib/md-storage";

// 初始化存储
initStorage();

// GET /api/cases/[id] - 获取单个案件
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const caseData = getCaseById(id);
    
    if (!caseData) {
      return NextResponse.json({ error: "案件不存在" }, { status: 404 });
    }
    
    return NextResponse.json(caseData);
  } catch (error) {
    console.error("Error fetching case:", error);
    return NextResponse.json({ error: "获取案件失败" }, { status: 500 });
  }
}

// PUT /api/cases/[id] - 更新案件
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const updatedCase = updateCase(id, body);
    
    if (!updatedCase) {
      return NextResponse.json({ error: "案件不存在" }, { status: 404 });
    }
    
    return NextResponse.json(updatedCase);
  } catch (error) {
    console.error("Error updating case:", error);
    return NextResponse.json({ error: "更新案件失败" }, { status: 500 });
  }
}

// DELETE /api/cases/[id] - 删除案件
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = deleteCase(id);
    
    if (!success) {
      return NextResponse.json({ error: "案件不存在" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting case:", error);
    return NextResponse.json({ error: "删除案件失败" }, { status: 500 });
  }
}
