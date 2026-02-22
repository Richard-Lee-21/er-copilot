import { create } from 'zustand';
import { Case, Evidence, TimelineEvent, DocumentFormData, CaseType, CaseStatus } from './types';
import { generateId } from './utils';

// 案件状态管理
interface CaseStore {
  cases: Case[];
  currentCase: Case | null;
  isLoading: boolean;
  error: string | null;
  
  // 案件操作
  setCases: (cases: Case[]) => void;
  setCurrentCase: (caseData: Case | null) => void;
  addCase: (caseData: Omit<Case, 'id' | 'createdAt' | 'updatedAt' | 'evidences' | 'timeline' | 'missingDocuments'>) => Case;
  updateCase: (id: string, updates: Partial<Case>) => void;
  deleteCase: (id: string) => void;
  
  // 证据操作
  addEvidence: (evidence: Evidence) => void;
  removeEvidence: (evidenceId: string) => void;
  
  // 时间轴操作
  updateTimeline: (timeline: TimelineEvent[]) => void;
  addTimelineEvent: (event: TimelineEvent) => void;
  removeTimelineEvent: (eventId: string) => void;
  
  // 加载状态
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useCaseStore = create<CaseStore>((set, get) => ({
  cases: [],
  currentCase: null,
  isLoading: false,
  error: null,
  
  setCases: (cases) => set({ cases }),
  
  setCurrentCase: (caseData) => set({ currentCase: caseData }),
  
  addCase: (caseData) => {
    const now = new Date().toISOString();
    const newCase: Case = {
      ...caseData,
      id: generateId('case'),
      createdAt: now,
      updatedAt: now,
      status: caseData.status || 'DRAFT',
      evidences: [],
      timeline: [],
      missingDocuments: [],
    };
    
    set((state) => ({
      cases: [newCase, ...state.cases],
    }));
    
    return newCase;
  },
  
  updateCase: (id, updates) => {
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
      ),
      currentCase:
        state.currentCase?.id === id
          ? { ...state.currentCase, ...updates, updatedAt: new Date().toISOString() }
          : state.currentCase,
    }));
  },
  
  deleteCase: (id) => {
    set((state) => ({
      cases: state.cases.filter((c) => c.id !== id),
      currentCase: state.currentCase?.id === id ? null : state.currentCase,
    }));
  },
  
  addEvidence: (evidence) => {
    const { currentCase } = get();
    if (!currentCase) return;
    
    set((state) => ({
      currentCase: state.currentCase
        ? {
            ...state.currentCase,
            evidences: [...state.currentCase.evidences, evidence],
            updatedAt: new Date().toISOString(),
          }
        : null,
    }));
  },
  
  removeEvidence: (evidenceId) => {
    const { currentCase } = get();
    if (!currentCase) return;
    
    set((state) => ({
      currentCase: state.currentCase
        ? {
            ...state.currentCase,
            evidences: state.currentCase.evidences.filter((e) => e.id !== evidenceId),
            updatedAt: new Date().toISOString(),
          }
        : null,
    }));
  },
  
  updateTimeline: (timeline) => {
    const { currentCase } = get();
    if (!currentCase) return;
    
    set((state) => ({
      currentCase: state.currentCase
        ? { ...state.currentCase, timeline, updatedAt: new Date().toISOString() }
        : null,
    }));
  },
  
  addTimelineEvent: (event) => {
    const { currentCase } = get();
    if (!currentCase) return;
    
    set((state) => ({
      currentCase: state.currentCase
        ? {
            ...state.currentCase,
            timeline: [...state.currentCase.timeline, event],
            updatedAt: new Date().toISOString(),
          }
        : null,
    }));
  },
  
  removeTimelineEvent: (eventId) => {
    const { currentCase } = get();
    if (!currentCase) return;
    
    set((state) => ({
      currentCase: state.currentCase
        ? {
            ...state.currentCase,
            timeline: state.currentCase.timeline.filter((e) => e.id !== eventId),
            updatedAt: new Date().toISOString(),
          }
        : null,
    }));
  },
  
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));

// 文书生成状态管理
interface DocumentStore {
  formData: DocumentFormData;
  generatedDocument: string;
  isGenerating: boolean;
  
  updateFormData: (data: Partial<DocumentFormData>) => void;
  setGeneratedDocument: (doc: string) => void;
  resetForm: () => void;
  setIsGenerating: (isGenerating: boolean) => void;
}

const initialFormData: DocumentFormData = {
  employeeName: '',
  employeeId: '',
  department: '',
  position: '',
  violationFacts: '',
  legalBasis: '',
  decisionDate: new Date().toISOString().split('T')[0],
  effectiveDate: '',
  additionalNotes: '',
};

export const useDocumentStore = create<DocumentStore>((set) => ({
  formData: initialFormData,
  generatedDocument: '',
  isGenerating: false,
  
  updateFormData: (data) =>
    set((state) => ({
      formData: { ...state.formData, ...data },
    })),
  
  setGeneratedDocument: (doc) => set({ generatedDocument: doc }),
  
  resetForm: () => set({ formData: initialFormData, generatedDocument: '' }),
  
  setIsGenerating: (isGenerating) => set({ isGenerating }),
}));

// 向导步骤状态
interface WizardStore {
  currentStep: number;
  selectedCaseType: CaseType | null;
  uploadedFiles: File[];
  
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setCaseType: (type: CaseType) => void;
  addFiles: (files: File[]) => void;
  removeFile: (fileName: string) => void;
  reset: () => void;
}

export const useWizardStore = create<WizardStore>((set) => ({
  currentStep: 1,
  selectedCaseType: null,
  uploadedFiles: [],
  
  setStep: (step) => set({ currentStep: step }),
  nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 3) })),
  prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 1) })),
  setCaseType: (type) => set({ selectedCaseType: type }),
  addFiles: (files) =>
    set((state) => ({
      uploadedFiles: [...state.uploadedFiles, ...files],
    })),
  removeFile: (fileName) =>
    set((state) => ({
      uploadedFiles: state.uploadedFiles.filter((f) => f.name !== fileName),
    })),
  reset: () =>
    set({
      currentStep: 1,
      selectedCaseType: null,
      uploadedFiles: [],
    }),
}));
