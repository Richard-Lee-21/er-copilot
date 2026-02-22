"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, FileText, Image, File, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWizardStore } from "@/lib/store";
import { formatFileSize, getFileTypeCategory, cn } from "@/lib/utils";
import { EVIDENCE_CHECKLIST, CaseType } from "@/lib/types";

const fileTypeConfig: Record<string, { accept: string[]; icon: React.ElementType }> = {
  image: { accept: [".jpg", ".jpeg", ".png", ".gif", ".bmp"], icon: Image },
  pdf: { accept: [".pdf"], icon: FileText },
  text: { accept: [".txt"], icon: File },
  audio: { accept: [".mp3", ".wav", ".m4a", ".aac"], icon: Volume2 },
  document: { accept: [".doc", ".docx"], icon: FileText },
};

export function EvidenceUpload() {
  const { uploadedFiles, addFiles, removeFile, selectedCaseType } = useWizardStore();
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setUploading(true);
      // 模拟上传延迟
      setTimeout(() => {
        addFiles(acceptedFiles);
        setUploading(false);
      }, 500);
    },
    [addFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpg", ".jpeg", ".png", ".gif", ".bmp"],
      "application/pdf": [".pdf"],
      "text/plain": [".txt"],
      "audio/*": [".mp3", ".wav", ".m4a", ".aac"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
  });

  const getFileIcon = (file: File) => {
    const category = getFileTypeCategory(file);
    return fileTypeConfig[category]?.icon || File;
  };

  // 证据清单匹配
  const checklist = selectedCaseType ? EVIDENCE_CHECKLIST[selectedCaseType as CaseType] : [];

  return (
    <div className="space-y-6">
      {/* 证据清单 */}
      {selectedCaseType && checklist.length > 0 && (
        <div className="rounded-lg border p-4">
          <h3 className="font-medium mb-3">标准证据清单</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {checklist.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-sm"
              >
                <div
                  className={cn(
                    "h-4 w-4 rounded border",
                    item.required ? "border-primary" : "border-muted-foreground"
                  )}
                />
                <span className={item.required ? "font-medium" : "text-muted-foreground"}>
                  {item.name}
                </span>
                {item.required && (
                  <Badge variant="outline" className="text-xs">
                    必需
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 上传区域 */}
      <div
        {...getRootProps()}
        className={cn(
          "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors cursor-pointer",
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary hover:bg-primary/5"
        )}
      >
        <input {...getInputProps()} />
        <Upload className="h-10 w-10 text-muted-foreground mb-4" />
        <p className="text-sm text-muted-foreground text-center">
          {isDragActive
            ? "放开以上传文件"
            : "拖拽文件到此处，或点击选择文件"}
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          支持图片 (JPG, PNG, GIF)、PDF、文本、音频 (MP3, WAV)、文档 (DOC, DOCX)
        </p>
      </div>

      {/* 已上传文件列表 */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">已上传文件 ({uploadedFiles.length})</h4>
          <div className="space-y-2">
            {uploadedFiles.map((file, index) => {
              const FileIcon = getFileIcon(file);
              return (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between rounded-lg border bg-card p-3"
                >
                  <div className="flex items-center gap-3">
                    <FileIcon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(file.name)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {uploading && (
        <p className="text-sm text-muted-foreground animate-pulse">上传中...</p>
      )}
    </div>
  );
}
