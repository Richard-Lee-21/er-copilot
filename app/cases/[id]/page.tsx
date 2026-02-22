"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  FileText, 
  Upload,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EvidenceChecklist, TimelineViewer, EvidenceUpload } from "@/components/case";
import { Case, CASE_TYPE_CONFIG, Evidence, TimelineEvent, CaseStatus } from "@/lib/types";
import { formatDate, generateId } from "@/lib/utils";
import { EmptyState } from "@/components/shared/empty-state";

const statusOptions: { value: CaseStatus; label: string }[] = [
  { value: "DRAFT", label: "草稿" },
  { value: "IN_PROGRESS", label: "进行中" },
  { value: "COMPLETED", label: "已完成" },
];

export default function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("evidence");

  useEffect(() => {
    fetchCase();
  }, [resolvedParams.id]);

  const fetchCase = async () => {
    try {
      const response = await fetch(`/api/cases/${resolvedParams.id}`);
      if (response.ok) {
        const data = await response.json();
        setCaseData(data);
      }
    } catch (error) {
      console.error("Failed to fetch case:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status: CaseStatus) => {
    if (!caseData) return;
    
    try {
      const response = await fetch(`/api/cases/${caseData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      
      if (response.ok) {
        const updated = await response.json();
        setCaseData(updated);
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleAddEvidence = async (evidence: Evidence) => {
    if (!caseData) return;
    
    const updatedEvidences = [...caseData.evidences, evidence];
    
    try {
      const response = await fetch(`/api/cases/${caseData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ evidences: updatedEvidences }),
      });
      
      if (response.ok) {
        const updated = await response.json();
        setCaseData(updated);
      }
    } catch (error) {
      console.error("Failed to add evidence:", error);
    }
  };

  const handleAddTimelineEvent = async (event: TimelineEvent) => {
    if (!caseData) return;
    
    const updatedTimeline = [...caseData.timeline, event];
    
    try {
      const response = await fetch(`/api/cases/${caseData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeline: updatedTimeline }),
      });
      
      if (response.ok) {
        const updated = await response.json();
        setCaseData(updated);
      }
    } catch (error) {
      console.error("Failed to add timeline event:", error);
    }
  };

  const handleUpdateTimelineEvent = async (id: string, updates: Partial<TimelineEvent>) => {
    if (!caseData) return;
    
    const updatedTimeline = caseData.timeline.map(event =>
      event.id === id ? { ...event, ...updates } : event
    );
    
    try {
      const response = await fetch(`/api/cases/${caseData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeline: updatedTimeline }),
      });
      
      if (response.ok) {
        const updated = await response.json();
        setCaseData(updated);
      }
    } catch (error) {
      console.error("Failed to update timeline event:", error);
    }
  };

  const handleDeleteTimelineEvent = async (id: string) => {
    if (!caseData) return;
    
    const updatedTimeline = caseData.timeline.filter(event => event.id !== id);
    
    try {
      const response = await fetch(`/api/cases/${caseData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeline: updatedTimeline }),
      });
      
      if (response.ok) {
        const updated = await response.json();
        setCaseData(updated);
      }
    } catch (error) {
      console.error("Failed to delete timeline event:", error);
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
          onClick: () => router.push("/"),
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{caseData.title}</h1>
            <p className="text-muted-foreground">
              {caseData.employeeName} · {caseData.employeeId}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href={`/cases/${caseData.id}/document`}>
            <Button>
              <FileText className="mr-2 h-4 w-4" />
              生成文书
            </Button>
          </Link>
        </div>
      </div>

      {/* 基本信息 */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">案件类型</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline">{CASE_TYPE_CONFIG[caseData.type].label}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">状态</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              {statusOptions.map(option => (
                <Button
                  key={option.value}
                  variant={caseData.status === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleStatusChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">创建时间</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{formatDate(caseData.createdAt, "datetime")}</p>
          </CardContent>
        </Card>
      </div>

      {/* 标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="evidence">
            <Upload className="mr-2 h-4 w-4" />
            证据管理
          </TabsTrigger>
          <TabsTrigger value="timeline">
            <Eye className="mr-2 h-4 w-4" />
            时间轴
          </TabsTrigger>
        </TabsList>

        <TabsContent value="evidence" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <EvidenceUpload />
            <EvidenceChecklist caseType={caseData.type} evidences={caseData.evidences} />
          </div>

          {/* 已上传证据列表 */}
          {caseData.evidences.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">已上传证据 ({caseData.evidences.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {caseData.evidences.map((evidence) => (
                    <div
                      key={evidence.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div>
                        <p className="font-medium">{evidence.fileName}</p>
                        <p className="text-sm text-muted-foreground">
                          {evidence.contentSummary || "暂无摘要"}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(evidence.uploadDate)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="timeline">
          <TimelineViewer
            timeline={caseData.timeline}
            onAddEvent={handleAddTimelineEvent}
            onUpdateEvent={handleUpdateTimelineEvent}
            onDeleteEvent={handleDeleteTimelineEvent}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
