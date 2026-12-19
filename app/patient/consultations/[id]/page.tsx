import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { fmtDateTime } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

// FR2.3 - a printable, shareable consultation summary. Ctrl+P saves it as a PDF.
export default async function ConsultationPrint({ params }: { params: { id: string } }) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT', 'DOCTOR', 'NURSE', 'MANAGER', 'ADMIN']);
  const ticket = await db.queueTicket.findUnique({
    where: { id: params.id },
    include: { clinic: true, patient: true, consultation: { include: { doctor: true } } }
  });
  if (!ticket || !ticket.consultation) notFound();
  if (user.role === 'PATIENT' && ticket.patientId !== user.id) notFound();

  // FR2.4 - count how often a summary is opened.
  await db.consultation.update({ where: { id: ticket.consultation.id }, data: { views: { increment: 1 } } });
  const c = ticket.consultation;

  return (
    <div style={{ background: '#fff', minHeight: '100vh', padding: '36px 44px', maxWidth: 820, margin: '0 auto' }}>
      <div className="no-print" style={{ marginBottom: 18 }}>
        <Link className="btn secondary small" href="/patient/consultations">
          {tr('Back to history')}
        </Link>
        <p className="help" style={{ marginTop: 8 }}>
          {tr('Press Ctrl+P (Cmd+P on a Mac) and choose “Save as PDF” to download or share this summary.')}
        </p>
      </div>

      <header style={{ borderBottom: '2px solid #0f172a', paddingBottom: 10, marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: 20 }}>{tr('Consultation summary')}</h1>
        <p className="small muted" style={{ margin: '4px 0 0' }}>
          {tr('Alamein International University Hospital · Alamein Hospital platform')}
        </p>
      </header>

      <table className="table" style={{ marginBottom: 20 }}>
        <tbody>
          <tr>
            <td className="muted" style={{ width: 160 }}>{tr('Patient')}</td>
            <td>{ticket.patient.fullName}</td>
          </tr>
          <tr>
            <td className="muted">{tr('Ticket')}</td>
            <td className="mono">{ticket.ticketNo}</td>
          </tr>
          <tr>
            <td className="muted">{tr('Clinic')}</td>
            <td>
              {ticket.clinic.name} · {ticket.clinic.department}
            </td>
          </tr>
          <tr>
            <td className="muted">{tr('Visit')}</td>
            <td>{fmtDateTime(ticket.completedAt ?? ticket.createdAt)}</td>
          </tr>
          <tr>
            <td className="muted">{tr('Attending doctor')}</td>
            <td>{c.doctor.fullName}</td>
          </tr>
          <tr>
            <td className="muted">{tr('Recorded')}</td>
            <td>{fmtDateTime(c.createdAt)}</td>
          </tr>
        </tbody>
      </table>

      <h2 style={{ fontSize: 15, margin: '0 0 6px' }}>{tr('Summary')}</h2>
      <p style={{ whiteSpace: 'pre-wrap', margin: '0 0 18px' }}>{c.summary}</p>

      <h2 style={{ fontSize: 15, margin: '0 0 6px' }}>{tr('Diagnosis')}</h2>
      <p style={{ margin: '0 0 18px' }}>{c.diagnosis ?? 'Not recorded.'}</p>

      <h2 style={{ fontSize: 15, margin: '0 0 6px' }}>{tr('Follow-up')}</h2>
      <p style={{ margin: '0 0 18px' }}>{c.followUp ?? 'Not recorded.'}</p>

      <p className="small muted" style={{ marginTop: 28, borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
        This summary was read {c.views} time{c.views === 1 ? '' : 's'} on the platform.
      </p>
    </div>
  );
}
