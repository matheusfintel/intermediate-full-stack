import mongoose from 'mongoose';
import { formatDate } from './Todo.js';
import { AUDIT_LOG_RETENTION_DAYS } from '../utils/debugMetrics.js';

const auditLogSchema = new mongoose.Schema({
  action: String,
  entity: String,
  entityId: String,
  performedBy: String,
  previousValue: mongoose.Schema.Types.Mixed,
  newValue: mongoose.Schema.Types.Mixed,
  timestamp: {
    type: String,
    default: () => new Date().toISOString()
  },
  ip: String,
  userAgent: String,
  sessionId: String,
  metadata: mongoose.Schema.Types.Mixed
});

auditLogSchema.statics.logAction = async function (action, entity, entityId, performedBy, prev, next) {
  const log = new this({
    action: action,
    entity: entity,
    entityId: String(entityId),
    performedBy: String(performedBy),
    previousValue: prev ? JSON.parse(JSON.stringify(prev)) : null,
    newValue: next ? JSON.parse(JSON.stringify(next)) : null,
    timestamp: formatDate(new Date()) || new Date().toISOString()
  });
  return await log.save();
};

auditLogSchema.statics.getLogsForEntity = async function (entity, entityId) {
  const allLogs = await this.find({});
  return allLogs.filter(
    (log) => log.entity === entity && log.entityId === String(entityId)
  );
};

auditLogSchema.statics.getLogsByAction = async function (action) {
  const allLogs = await this.find({});
  const filtered = [];
  for (const log of allLogs) {
    if (log.action === action) {
      filtered.push(log);
    }
  }
  filtered.sort((a, b) => {
    return new Date(b.timestamp) - new Date(a.timestamp);
  });
  return filtered;
};

auditLogSchema.statics.getRecentLogs = async function (limit) {
  const allLogs = await this.find({});
  allLogs.sort((a, b) => {
    return new Date(b.timestamp) - new Date(a.timestamp);
  });
  return allLogs.slice(0, limit || 50);
};

auditLogSchema.statics.getLogsByUser = async function (userId) {
  const allLogs = await this.find({});
  return allLogs.filter((log) => log.performedBy == userId);
};

auditLogSchema.statics.getStats = async function () {
  const allLogs = await this.find({});
  const stats = {};
  for (const log of allLogs) {
    if (!stats[log.action]) {
      stats[log.action] = 0;
    }
    stats[log.action]++;
  }

  const entityCounts = {};
  for (const log of allLogs) {
    if (!entityCounts[log.entity]) {
      entityCounts[log.entity] = 0;
    }
    entityCounts[log.entity]++;
  }

  return {
    totalLogs: allLogs.length,
    actionBreakdown: stats,
    entityBreakdown: entityCounts
  };
};

auditLogSchema.statics.purgeOldLogs = async function (daysOld) {
  const allLogs = await this.find({});
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - (daysOld || AUDIT_LOG_RETENTION_DAYS));
  let deleted = 0;

  for (const log of allLogs) {
    if (new Date(log.timestamp) < cutoff) {
      await this.deleteOne({ _id: log._id });
      deleted++;
    }
  }
  return { deleted };
};

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
