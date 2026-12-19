// FR9.4 / FR3.3 - export dashboard figures.
//   /api/export?report=kpi&format=csv    (opens in Excel)
//   /api/export?report=kpi&format=xlsx   (real .xlsx workbook)
// Reads the same aggregates the dashboards show; writes nothing.
import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
import { avg, todayStr } from '@/lib/utils';

const DIMENSIONS = [
  ['respect', 'Respect and dignity'],
  ['communication', 'Communication'],
  ['involvement', 'Patient involvement'],
  ['responsiveness', 'Responsiveness'],
  ['accessibility', 'Accessibility']
] as const;

function csv(rows: (string | number)[][]): string {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const s = String(cell ?? '');
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(',')
    )
    .join('\r\n');
}

async function buildRows(report: string, from: Date, to: Date) {
  if (report === 'shift') {
    const tickets = await db.queueTicket.findMany({
      where: { queueDate: todayStr(), status: { not: 'CANCELLED' } },
      include: { clinic: true, payment: true }
    });
    const rows: (string | number)[][] = [['Clinic', 'Tickets', 'Walk-ins', 'Completed', 'Waiting', 'Collected EGP']];
    for (const name of [...new Set(tickets.map((t) => t.clinic.name))]) {
      const set = tickets.filter((t) => t.clinic.name === name);
      rows.push([
        name,
        set.length,
        set.filter((t) => t.type === 'WALKIN').length,
        set.filter((t) => t.status === 'COMPLETED').length,
        set.filter((t) => t.status === 'WAITING').length,
        set.filter((t) => t.payment?.status === 'PAID').reduce((s, t) => s + (t.payment?.amount ?? 0), 0)
      ]);
    }
    return rows;
  }

  const clinics = await db.clinic.findMany({ orderBy: { name: 'asc' } });
  const rows: (string | number)[][] = [
    ['Clinic', 'Responses', 'Overall', ...DIMENSIONS.map(([, label]) => label), 'Complaints', 'Open', 'Escalated']
  ];
  for (const c of clinics) {
    const feedback = await db.feedback.findMany({ where: { clinicId: c.id, createdAt: { gte: from, lte: to } } });
    const complaints = await db.complaint.findMany({ where: { clinicId: c.id, createdAt: { gte: from, lte: to } } });
    rows.push([
      c.name,
      feedback.length,
      avg(feedback.map((f) => f.overall)),
      ...DIMENSIONS.map(([key]) => avg(feedback.map((f) => f[key]))),
      complaints.length,
      complaints.filter((x) => x.status === 'OPEN').length,
      complaints.filter((x) => x.status === 'ESCALATED').length
    ]);
  }
  return rows;
}

export async function GET(req: Request) {
  const user = await guard(['MANAGER', 'ADMIN', 'RECEPTIONIST']);
  if (!user) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const url = new URL(req.url);
  const report = url.searchParams.get('report') ?? 'kpi';
  const format = url.searchParams.get('format') ?? 'csv';
  const to = url.searchParams.get('to') ? new Date(url.searchParams.get('to') + 'T23:59:59Z') : new Date();
  const from = url.searchParams.get('from')
    ? new Date(url.searchParams.get('from') + 'T00:00:00Z')
    : new Date(Date.now() - 30 * 24 * 3600 * 1000);

  const rows = await buildRows(report, from, to);
  const stamp = new Date().toISOString().slice(0, 10);
  const base = `${report}-report-${stamp}`;

  if (format === 'xlsx') {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Alamein Hospital';
    const sheet = wb.addWorksheet(report === 'shift' ? 'Shift report' : 'Department KPIs');
    rows.forEach((r, i) => {
      const row = sheet.addRow(r);
      if (i === 0) {
        row.font = { bold: true };
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8EFFD' } };
      }
    });
    sheet.columns.forEach((col) => {
      col.width = 22;
    });
    const buffer = await wb.xlsx.writeBuffer();
    return new NextResponse(buffer as ArrayBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${base}.xlsx"`
      }
    });
  }

  return new NextResponse(csv(rows), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${base}.csv"`
    }
  });
}
