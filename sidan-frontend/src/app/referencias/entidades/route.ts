import { getInstitutions } from '../../../lib/reference';
export async function GET() {
  try {
    return Response.json(await getInstitutions());
  } catch {
    return Response.json({ error: 'El directorio no está disponible.' }, { status: 503 });
  }
}
