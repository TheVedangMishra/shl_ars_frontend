import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    let xlsx: any;
    try {
      xlsx = await import('xlsx');
    } catch (e) {
      return NextResponse.json({ error: 'Missing dependency: please run `npm install xlsx` in the client folder.' }, { status: 500 });
    }

    const filePath = path.join(process.cwd(), 'app', 'dataset', 'Gen_AI Dataset.xlsx');
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Dataset file not found at app/dataset/Gen_AI Dataset.xlsx' }, { status: 404 });
    }

    const data = fs.readFileSync(filePath);
    const workbook = xlsx.read(data, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheetName];
    const rows = xlsx.utils.sheet_to_json(sheet as any);

    // Expect rows to have a numeric `score` or similar field; try common names
    const scoreKeys = ['score', 'Score', 'marks', 'Marks'];
    const key = scoreKeys.find(k => rows.length && Object.prototype.hasOwnProperty.call(rows[0], k));

    const parsed = rows.map((r: any, i: number) => ({ id: r.id ?? i + 1, ...r }));
    if (key) {
      parsed.sort((a: any, b: any) => (Number(b[key]) || 0) - (Number(a[key]) || 0));
    }

    const top5 = parsed.slice(0, 5);
    return NextResponse.json({ top5, downloadUrl: '/api/download' });
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
