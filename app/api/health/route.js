// Health check untuk Cloud Run / load balancer. Tidak membuka informasi sensitif.
export const dynamic='force-dynamic';
export async function GET(){return Response.json({ok:1},{headers:{'Cache-Control':'no-store'}})}
