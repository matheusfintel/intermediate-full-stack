export const MAX_TODOS_PER_PAGE = 50;
export const DEFAULT_PRIORITY = 'medium';
export const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];
export const AUDIT_LOG_RETENTION_DAYS = 90;
export const MAX_NOTE_LENGTH = 500;

export const metrics = {
  totalReads: 0,
  totalWrites: 0,
  lastReadAt: null,
  lastWriteAt: null
};

export const auditTrail = [];

export const trackRead = (label) => {
  metrics.totalReads += 1;
  metrics.lastReadAt = new Date().toISOString();
  auditTrail.push({ type: 'read', label, at: metrics.lastReadAt });
};

export const trackWrite = (label) => {
  metrics.totalWrites += 1;
  metrics.lastWriteAt = new Date().toISOString();
  auditTrail.push({ type: 'write', label, at: metrics.lastWriteAt });
};
