import { useCaseStore, useDocumentStore, useWizardStore } from '../lib/store';

describe('CaseStore', () => {
  beforeEach(() => {
    useCaseStore.setState({
      cases: [],
      currentCase: null,
      isLoading: false,
      error: null,
    });
  });

  it('should add a case', () => {
    const { addCase, cases } = useCaseStore.getState();
    
    const newCase = addCase({
      type: 'SERIOUS_VIOLATION',
      title: 'Test Case',
      employeeName: 'John Doe',
      employeeId: 'EMP001',
      status: 'DRAFT',
    });

    expect(newCase.id).toBeDefined();
    expect(newCase.title).toBe('Test Case');
    expect(useCaseStore.getState().cases.length).toBe(1);
  });

  it('should update a case', () => {
    const { addCase, updateCase } = useCaseStore.getState();
    
    const newCase = addCase({
      type: 'SERIOUS_VIOLATION',
      title: 'Test Case',
      employeeName: 'John Doe',
      employeeId: 'EMP001',
      status: 'DRAFT',
    });

    updateCase(newCase.id, { title: 'Updated Title' });
    
    const updated = useCaseStore.getState().cases.find(c => c.id === newCase.id);
    expect(updated?.title).toBe('Updated Title');
  });

  it('should delete a case', () => {
    const { addCase, deleteCase } = useCaseStore.getState();
    
    const newCase = addCase({
      type: 'SERIOUS_VIOLATION',
      title: 'Test Case',
      employeeName: 'John Doe',
      employeeId: 'EMP001',
      status: 'DRAFT',
    });

    expect(useCaseStore.getState().cases.length).toBe(1);
    
    deleteCase(newCase.id);
    
    expect(useCaseStore.getState().cases.length).toBe(0);
  });

  it('should set current case', () => {
    const { setCurrentCase } = useCaseStore.getState();
    
    const testCase = {
      id: 'test-1',
      type: 'SERIOUS_VIOLATION' as const,
      title: 'Test Case',
      employeeName: 'John Doe',
      employeeId: 'EMP001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'DRAFT' as const,
      evidences: [],
      timeline: [],
      missingDocuments: [],
    };

    setCurrentCase(testCase);
    
    expect(useCaseStore.getState().currentCase).toEqual(testCase);
  });
});

describe('DocumentStore', () => {
  beforeEach(() => {
    useDocumentStore.setState({
      formData: {
        employeeName: '',
        employeeId: '',
        department: '',
        position: '',
        violationFacts: '',
        legalBasis: '',
        decisionDate: new Date().toISOString().split('T')[0],
        effectiveDate: '',
        additionalNotes: '',
      },
      generatedDocument: '',
      isGenerating: false,
    });
  });

  it('should update form data', () => {
    const { updateFormData } = useDocumentStore.getState();
    
    updateFormData({
      employeeName: 'John Doe',
      employeeId: 'EMP001',
    });

    const { formData } = useDocumentStore.getState();
    expect(formData.employeeName).toBe('John Doe');
    expect(formData.employeeId).toBe('EMP001');
  });

  it('should set generated document', () => {
    const { setGeneratedDocument } = useDocumentStore.getState();
    
    setGeneratedDocument('# Test Document');
    
    expect(useDocumentStore.getState().generatedDocument).toBe('# Test Document');
  });

  it('should reset form', () => {
    const { updateFormData, resetForm } = useDocumentStore.getState();
    
    updateFormData({
      employeeName: 'John Doe',
      violationFacts: 'Test facts',
    });

    resetForm();

    const { formData, generatedDocument } = useDocumentStore.getState();
    expect(formData.employeeName).toBe('');
    expect(formData.violationFacts).toBe('');
    expect(generatedDocument).toBe('');
  });
});

describe('WizardStore', () => {
  beforeEach(() => {
    useWizardStore.setState({
      currentStep: 1,
      selectedCaseType: null,
      uploadedFiles: [],
    });
  });

  it('should navigate steps', () => {
    const { nextStep, prevStep } = useWizardStore.getState();
    
    nextStep();
    expect(useWizardStore.getState().currentStep).toBe(2);
    
    nextStep();
    expect(useWizardStore.getState().currentStep).toBe(3);
    
    nextStep(); // Should not exceed max
    expect(useWizardStore.getState().currentStep).toBe(3);
    
    prevStep();
    expect(useWizardStore.getState().currentStep).toBe(2);
  });

  it('should set case type', () => {
    const { setCaseType } = useWizardStore.getState();
    
    setCaseType('SERIOUS_VIOLATION');
    
    expect(useWizardStore.getState().selectedCaseType).toBe('SERIOUS_VIOLATION');
  });

  it('should manage uploaded files', () => {
    const { addFiles, removeFile } = useWizardStore.getState();
    
    const file1 = new File([''], 'test1.pdf', { type: 'application/pdf' });
    const file2 = new File([''], 'test2.pdf', { type: 'application/pdf' });
    
    addFiles([file1]);
    expect(useWizardStore.getState().uploadedFiles.length).toBe(1);
    
    addFiles([file2]);
    expect(useWizardStore.getState().uploadedFiles.length).toBe(2);
    
    removeFile('test1.pdf');
    expect(useWizardStore.getState().uploadedFiles.length).toBe(1);
    expect(useWizardStore.getState().uploadedFiles[0].name).toBe('test2.pdf');
  });

  it('should reset wizard', () => {
    const { setCaseType, addFiles, reset } = useWizardStore.getState();
    
    setCaseType('PROBATION_FAIL');
    addFiles([new File([''], 'test.pdf', { type: 'application/pdf' })]);
    
    reset();
    
    const state = useWizardStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.selectedCaseType).toBeNull();
    expect(state.uploadedFiles.length).toBe(0);
  });
});
