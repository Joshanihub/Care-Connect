import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  prescriptionId: z.string().uuid(),
})

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Supabase service credentials are not configured' }, { status: 503 })
  }

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  const { data, error } = await supabase
    .from('prescriptions')
    .select('id, medications, diagnosis, notes, qr_code, valid_until, created_at, patients(profiles(first_name,last_name)), doctors(profiles(first_name,last_name))')
    .eq('id', parsed.data.prescriptionId)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'Prescription not found' }, { status: 404 })
  }

  const html = renderPrescriptionHtml(data)
  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `inline; filename="prescription-${data.id}.html"`,
    },
  })
}

function renderPrescriptionHtml(prescription: any) {
  const patient = prescription.patients?.profiles
  const doctor = prescription.doctors?.profiles
  const medications = (prescription.medications ?? [])
    .map(
      (item: any) =>
        `<tr><td>${escapeHtml(item.name ?? '')}</td><td>${escapeHtml(item.dosage ?? '')}</td><td>${escapeHtml(item.frequency ?? '')}</td><td>${escapeHtml(item.duration ?? '')}</td><td>${escapeHtml(item.instructions ?? '')}</td></tr>`,
    )
    .join('')

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Prescription ${escapeHtml(prescription.id)}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; color: #0f172a; }
    h1 { color: #0369a1; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; }
    th { background: #f8fafc; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
    .box { border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>CareConnect Prescription</h1>
  <div class="meta">
    <div class="box"><strong>Patient</strong><br>${escapeHtml(`${patient?.first_name ?? ''} ${patient?.last_name ?? ''}`.trim())}</div>
    <div class="box"><strong>Doctor</strong><br>${escapeHtml(`${doctor?.first_name ?? ''} ${doctor?.last_name ?? ''}`.trim())}</div>
    <div class="box"><strong>Issued</strong><br>${escapeHtml(new Date(prescription.created_at).toLocaleString())}</div>
    <div class="box"><strong>Valid Until</strong><br>${escapeHtml(prescription.valid_until ?? 'Not specified')}</div>
  </div>
  <table>
    <thead><tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead>
    <tbody>${medications}</tbody>
  </table>
  <p><strong>Diagnosis:</strong> ${escapeHtml(prescription.diagnosis ?? 'Not recorded')}</p>
  <p><strong>Notes:</strong> ${escapeHtml(prescription.notes ?? 'None')}</p>
  <p><strong>QR Code:</strong> ${escapeHtml(prescription.qr_code ?? '')}</p>
</body>
</html>`
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char)
}
