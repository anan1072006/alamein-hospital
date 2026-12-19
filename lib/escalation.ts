import { db } from './db';

/**
 * Process 9.6 Escalate Unresolved Complaint after 48 Hours (FR16.5).
 * Every open complaint whose 48-hour deadline has passed becomes ESCALATED and the
 * escalation timestamp is recorded. Called before the manager screens render, so the
 * rule holds even when nobody clicks a button.
 */
export async function escalateOverdueComplaints(): Promise<number> {
  const overdue = await db.complaint.findMany({
    where: {
      status: { in: ['OPEN', 'IN_REVIEW'] },
      slaDueAt: { lt: new Date() }
    },
    select: { id: true }
  });
  if (overdue.length === 0) return 0;

  await db.complaint.updateMany({
    where: { id: { in: overdue.map((c) => c.id) } },
    data: { status: 'ESCALATED', escalatedAt: new Date() }
  });
  return overdue.length;
}
