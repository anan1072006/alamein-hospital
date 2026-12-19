import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Shell from '@/components/Shell';
import { Alert, Badge } from '@/components/ui';
import { money } from '@/lib/utils';
import { i18n } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function PayPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { ok?: string; err?: string };
}) {
  const { tr } = await i18n();
  const user = await requireUser(['PATIENT']);
  const ticket = await db.queueTicket.findUnique({
    where: { id: params.id },
    include: { clinic: true, payment: true }
  });
  if (!ticket || ticket.patientId !== user.id) notFound();

  return (
    <Shell user={user} active="/patient">
      <div className="page-head">
        <div>
          <div className="crumb">
            <Link href={`/patient/tickets/${ticket.id}`}>Ticket {ticket.ticketNo}</Link> / {tr('Checkout')}
          </div>
          <h1>{tr('Secure checkout')}</h1>
          <p>{tr('Process 5.0 Manage Payment Transactions · steps 5.1 to 5.6')}</p>
        </div>
        <Badge value="PENDING" text="Simulated gateway" />
      </div>

      <Alert ok={searchParams.ok} err={searchParams.err} />

      <div className="grid g2">
        <div className="card">
          <h3>{tr('Order summary (5.1)')}</h3>
          <table className="table">
            <tbody>
              <tr>
                <td className="muted">{tr('Clinic')}</td>
                <td>{ticket.clinic.name}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Department')}</td>
                <td>{ticket.clinic.department}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Visit')}</td>
                <td>
                  {ticket.queueDate} · {ticket.appointmentAt ?? 'walk-in'}
                </td>
              </tr>
              <tr>
                <td className="muted">{tr('Ticket')}</td>
                <td className="mono">{ticket.ticketNo}</td>
              </tr>
              <tr>
                <td className="muted">{tr('Payment reference')}</td>
                <td className="mono">{ticket.payment?.reference ?? '—'}</td>
              </tr>
            </tbody>
          </table>
          <div className="divider" />
          <div className="split">
            <b>{tr('Total payable')}</b>
            <b className="right" style={{ fontSize: 20 }}>
              {money(ticket.payment?.amount ?? ticket.clinic.fee)}
            </b>
          </div>
          <p className="help" style={{ marginTop: 10 }}>
            The gateway is a simulator: no real card is charged, but the transaction really is written to the Payment
            table and the ticket is updated.
          </p>
        </div>

        <div className="card">
          <h3>{tr('Card details (5.2)')}</h3>
          {ticket.payment?.status === 'PAID' ? (
            <div className="alert ok">{tr('This ticket is already paid.')}</div>
          ) : (
            <form action="/api/payments/online" method="post">
              <input type="hidden" name="ticketId" value={ticket.id} />
              <div className="field">
                <label className="label">{tr('Cardholder name')}</label>
                <input className="input" name="cardName" required defaultValue={user.fullName} />
              </div>
              <div className="field">
                <label className="label">{tr('Card number')}</label>
                <input
                  className="input mono"
                  name="cardNumber"
                  required
                  defaultValue="4242 4242 4242 4242"
                  inputMode="numeric"
                />
                <div className="help">{tr('Test card. Use 4000 0000 0000 0002 to simulate a decline.')}</div>
              </div>
              <div className="row">
                <div className="field">
                  <label className="label">{tr('Expiry')}</label>
                  <input className="input" name="expiry" required defaultValue="12/29" placeholder="MM/YY" />
                </div>
                <div className="field">
                  <label className="label">{tr('CVV')}</label>
                  <input className="input" name="cvv" required defaultValue="123" maxLength={4} />
                </div>
              </div>
              <button className="btn block" type="submit">
                Pay {money(ticket.payment?.amount ?? ticket.clinic.fee)}
              </button>
            </form>
          )}
        </div>
      </div>
    </Shell>
  );
}
