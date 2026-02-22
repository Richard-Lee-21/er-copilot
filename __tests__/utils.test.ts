import {
  cn,
  generateId,
  formatDate,
  formatFileSize,
  getFileTypeCategory,
  truncateText,
  debounce,
  throttle,
  sortTimelineEvents,
} from '../lib/utils';

describe('cn utility', () => {
  it('should merge class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('should handle conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
  });

  it('should merge tailwind classes correctly', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });
});

describe('generateId', () => {
  it('should generate unique IDs', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });

  it('should include prefix', () => {
    const id = generateId('case');
    expect(id.startsWith('case-')).toBe(true);
  });
});

describe('formatDate', () => {
  const testDate = '2024-01-15T10:30:00Z';

  it('should format short date', () => {
    const result = formatDate(testDate, 'short');
    expect(result).toContain('2024');
    expect(result).toContain('01');
    expect(result).toContain('15');
  });

  it('should format long date', () => {
    const result = formatDate(testDate, 'long');
    expect(result).toContain('2024');
  });

  it('should format datetime', () => {
    const result = formatDate(testDate, 'datetime');
    expect(result).toContain('2024');
    expect(result).toContain(':');
  });

  it('should handle invalid date', () => {
    expect(formatDate('invalid')).toBe('无效日期');
  });
});

describe('formatFileSize', () => {
  it('should format bytes', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(500)).toBe('500 B');
  });

  it('should format kilobytes', () => {
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1536)).toBe('1.5 KB');
  });

  it('should format megabytes', () => {
    expect(formatFileSize(1048576)).toBe('1 MB');
    expect(formatFileSize(2621440)).toBe('2.5 MB');
  });
});

describe('getFileTypeCategory', () => {
  it('should identify image files', () => {
    const file = new File([''], 'test.jpg', { type: 'image/jpeg' });
    expect(getFileTypeCategory(file)).toBe('image');
  });

  it('should identify PDF files', () => {
    const file = new File([''], 'test.pdf', { type: 'application/pdf' });
    expect(getFileTypeCategory(file)).toBe('pdf');
  });

  it('should identify audio files', () => {
    const file = new File([''], 'test.mp3', { type: 'audio/mpeg' });
    expect(getFileTypeCategory(file)).toBe('audio');
  });

  it('should identify text files', () => {
    const file = new File([''], 'test.txt', { type: 'text/plain' });
    expect(getFileTypeCategory(file)).toBe('text');
  });
});

describe('truncateText', () => {
  it('should not truncate short text', () => {
    expect(truncateText('short', 10)).toBe('short');
  });

  it('should truncate long text', () => {
    expect(truncateText('this is a long text', 10)).toBe('this is a ...');
  });
});

describe('sortTimelineEvents', () => {
  it('should sort events by timestamp ascending', () => {
    const events = [
      { timestamp: '2024-01-15T10:00:00Z', id: '1' },
      { timestamp: '2024-01-10T10:00:00Z', id: '2' },
      { timestamp: '2024-01-20T10:00:00Z', id: '3' },
    ];

    const sorted = sortTimelineEvents(events as any);
    expect(sorted[0].id).toBe('2');
    expect(sorted[1].id).toBe('1');
    expect(sorted[2].id).toBe('3');
  });

  it('should place events without timestamp at the end', () => {
    const events = [
      { timestamp: '2024-01-15T10:00:00Z', id: '1' },
      { timestamp: null, id: '2' },
      { timestamp: '2024-01-10T10:00:00Z', id: '3' },
    ];

    const sorted = sortTimelineEvents(events as any);
    expect(sorted[2].id).toBe('2');
  });

  it('should handle all events without timestamp', () => {
    const events = [
      { timestamp: null, id: '1' },
      { timestamp: null, id: '2' },
    ];

    const sorted = sortTimelineEvents(events as any);
    expect(sorted.length).toBe(2);
  });
});
