import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  const filePath = path.join(process.cwd(), 'app', 'dataset', 'Gen_AI Dataset.xlsx');
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: 'Dataset file not found.' }, { status: 404 });
  }

  const data = fs.readFileSync(filePath);
  return new NextResponse(data, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="Gen_AI Dataset.xlsx"',
    },
  });
}
