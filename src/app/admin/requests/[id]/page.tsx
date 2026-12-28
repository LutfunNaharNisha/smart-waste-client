import { RequestDetailsView } from "@/components/dashboard/RequestDetailsView";
export default async function AdminRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestDetailsView id={id} />;
}
