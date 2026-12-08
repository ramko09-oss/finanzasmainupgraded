import { getRates, ratePages } from '../../../../lib/reference';

export async function GET(_request: Request, { params }: { params: Promise<{ pagina: string }> }) {
  const { pagina } = await params;
  const page = Number(pagina);
  if (!Number.isInteger(page) || page < 1 || page > ratePages) {
    return Response.json({ error: 'Página inválida' }, { status: 404 });
  }
  try {
    return Response.json({ page, pages: ratePages, items: await getRates(page) });
  } catch {
    return Response.json({ error: 'No se pudieron cargar las cotizaciones.' }, { status: 503 });
  }
}
