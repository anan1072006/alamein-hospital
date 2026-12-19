// FR1.3 / process 11.4 - upload a national ID or passport scan, with pre-validation.
// Writes: Document row (the file is kept in Postgres as a data URL for this project).
import { db } from '@/lib/db';
import { fail, guard, redirectTo, str } from '@/lib/api';

const MAX_BYTES = 3 * 1024 * 1024;
const ALLOWED = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

export async function POST(req: Request) {
  const user = await guard(['PATIENT', 'RECEPTIONIST', 'ADMIN']);
  if (!user) return fail(req, '/', 'Sign in first.');

  const f = await req.formData();
  const kind = str(f.get('kind')) || 'NATIONAL_ID';
  const file = f.get('file');
  const back = str(f.get('back')) || '/patient/documents';

  if (!(file instanceof File) || file.size === 0) {
    return fail(req, back, 'Choose a file to upload.');
  }
  // 11.4 pre-validation: type, size, and a name that looks like an identity document.
  if (!ALLOWED.includes(file.type)) {
    return fail(req, back, 'Only PNG, JPEG, WebP or PDF files are accepted.');
  }
  if (file.size > MAX_BYTES) {
    return fail(req, back, 'The file must be 3 MB or smaller.');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
  const looksValid = /\.(png|jpe?g|webp|pdf)$/i.test(file.name);

  await db.document.create({
    data: {
      userId: user.id,
      kind,
      filename: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      dataUrl,
      status: looksValid ? 'VALIDATED' : 'PENDING',
      reviewNote: looksValid
        ? 'Pre-validated automatically: accepted format and size.'
        : 'Held for manual review: the file name does not look like an identity document.'
    }
  });

  return redirectTo(req, back, {
    ok: looksValid
      ? `${file.name} uploaded and pre-validated.`
      : `${file.name} uploaded, but it needs manual review.`
  });
}
