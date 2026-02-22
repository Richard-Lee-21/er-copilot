"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Plus, 
  FolderOpen, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Case, CASE_TYPE_CONFIG, CaseStatus } from "@/lib/types";
import { formatDate, cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const statusConfig: Record<CaseStatus, { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }> = {
  DRAFT: { label: "草稿", variant: "secondary" },
  IN_PROGRESS: { label: "进行中", variant: "warning" },
  COMPLETED: { label: "已完成", variant: "success" },
};

export default function HomePage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [caseToDelete, setCaseToDelete] = useState<Case | null>(null);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const response = await fetch("/api/cases");
      const data = await response.json();
      setCases(data);
    } catch (error) {
      console.error("Failed to fetch cases:", error);
      // 使用模拟数据
      setCases([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!caseToDelete) return;
    
    try {
      await fetch(`/api/cases/${caseToDelete.id}`, { method: "DELETE" });
      setCases(cases.filter((c) => c.id !== caseToDelete.id));
    } catch (error) {
      console.error("Failed to delete case:", error);
    } finally {
      setDeleteDialogOpen(false);
      setCaseToDelete(null);
    }
  };

  // 统计数据
  const stats = {
    total: cases.length,
    inProgress: cases.filter((c) => c.status === "IN_PROGRESS").length,
    completed: cases.filter((c) => c.status === "COMPLETED").length,
    draft: cases.filter((c) => c.status === "DRAFT").length,
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">案件列表</h1>
          <p className="text-muted-foreground">管理所有员工关系案件</p>
        </div>
        <Link href="/cases/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            新建案件
          </Button>
        </Link>
      </div>

      {/* 统计卡片 */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">全部案件</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">进行中</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已完成</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">草稿</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.draft}</div>
          </CardContent>
        </Card>
      </div>

      {/* 案件列表 */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">加载中...</div>
      ) : cases.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="暂无案件"
          description="点击上方按钮创建第一个案件"
          action={{
            label: "创建案件",
            onClick: () => window.location.href = "/cases/new",
          }}
        />
      ) : (
        <div className="rounded-lg border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium">案件标题</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">员工信息</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">案件类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((caseItem) => (
                  <tr key={caseItem.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/cases/${caseItem.id}`}
                        className="font-medium hover:underline"
                      >
                        {caseItem.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm">{caseItem.employeeName}</p>
                        <p className="text-xs text-muted-foreground">
                          {caseItem.employeeId}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">
                        {CASE_TYPE_CONFIG[caseItem.type].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusConfig[caseItem.status].variant}>
                        {statusConfig[caseItem.status].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(caseItem.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/cases/${caseItem.id}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link href={`/cases/${caseItem.id}/document`}>
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            setCaseToDelete(caseItem);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <p className="py-4">
            确定要删除案件 "{caseToDelete?.title}" 吗？此操作无法撤销。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
