"use client";

import { useState } from "react";
import { 
  Circle, 
  Plus, 
  Pencil, 
  Trash2, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TimelineEvent, TimelineTag } from "@/lib/types";
import { formatDate, generateId, sortTimelineEvents, cn } from "@/lib/utils";

interface TimelineViewerProps {
  timeline: TimelineEvent[];
  onAddEvent: (event: TimelineEvent) => void;
  onUpdateEvent: (id: string, updates: Partial<TimelineEvent>) => void;
  onDeleteEvent: (id: string) => void;
}

const tagConfig: Record<TimelineTag, { color: string; icon: React.ElementType }> = {
  RISK: { color: "text-red-500", icon: AlertTriangle },
  WARNING: { color: "text-yellow-500", icon: AlertCircle },
  NORMAL: { color: "text-green-500", icon: CheckCircle },
};

export function TimelineViewer({
  timeline,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}: TimelineViewerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  
  const [timestamp, setTimestamp] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState<TimelineTag>("NORMAL");

  const sortedTimeline = sortTimelineEvents(timeline);

  const handleOpenDialog = (event?: TimelineEvent) => {
    if (event) {
      setEditingEvent(event);
      setTimestamp(event.timestamp || "");
      setDescription(event.description);
      setTag(event.tag);
    } else {
      setEditingEvent(null);
      setTimestamp("");
      setDescription("");
      setTag("NORMAL");
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!description.trim()) return;

    if (editingEvent) {
      onUpdateEvent(editingEvent.id, {
        timestamp: timestamp || null,
        description,
        tag,
        isEdited: true,
      });
    } else {
      onAddEvent({
        id: generateId("event"),
        timestamp: timestamp || null,
        description,
        sourceEvidenceId: "manual",
        tag,
        isEdited: true,
      });
    }

    setIsDialogOpen(false);
    setEditingEvent(null);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">时间轴</CardTitle>
          <Button size="sm" onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-1" />
            添加事件
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {sortedTimeline.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>暂无时间轴事件</p>
            <p className="text-sm">上传证据后将自动生成时间轴</p>
          </div>
        ) : (
          <div className="relative">
            {/* 时间轴线 */}
            <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-muted" />

            {/* 事件列表 */}
            <div className="space-y-4">
              {sortedTimeline.map((event, index) => {
                const config = tagConfig[event.tag];
                const TagIcon = config.icon;
                
                return (
                  <div key={event.id} className="relative flex gap-4 pl-8">
                    {/* 时间节点 */}
                    <div
                      className={cn(
                        "absolute left-0 flex h-6 w-6 items-center justify-center rounded-full bg-background border-2",
                        config.color
                      )}
                    >
                      <TagIcon className="h-3 w-3" />
                    </div>

                    {/* 事件内容 */}
                    <div className="flex-1 rounded-lg border bg-card p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          {event.timestamp ? (
                            <p className="text-sm font-medium text-muted-foreground">
                              {formatDate(event.timestamp, "datetime")}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground italic">
                              无时间信息
                            </p>
                          )}
                          <p className="mt-1 text-sm">{event.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge
                              variant={
                                event.tag === "RISK"
                                  ? "destructive"
                                  : event.tag === "WARNING"
                                  ? "warning"
                                  : "success"
                              }
                            >
                              {event.tag === "RISK"
                                ? "风险"
                                : event.tag === "WARNING"
                                ? "警告"
                                : "正常"}
                            </Badge>
                            {event.isEdited && (
                              <Badge variant="outline" className="text-xs">
                                已编辑
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleOpenDialog(event)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => onDeleteEvent(event.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>

      {/* 编辑对话框 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? "编辑事件" : "添加事件"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid gap-2">
              <Label>时间</Label>
              <Input
                type="datetime-local"
                value={timestamp}
                onChange={(e) => setTimestamp(e.target.value)}
              />
            </div>
            
            <div className="grid gap-2">
              <Label>事件描述 *</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="请输入事件描述"
                rows={3}
              />
            </div>
            
            <div className="grid gap-2">
              <Label>标签</Label>
              <Select
                value={tag}
                onValueChange={(value: TimelineTag) => setTag(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NORMAL">正常</SelectItem>
                  <SelectItem value="WARNING">警告</SelectItem>
                  <SelectItem value="RISK">风险</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={!description.trim()}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
