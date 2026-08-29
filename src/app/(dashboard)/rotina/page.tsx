import { requireSession } from "@/lib/session";
import { getRoutineItems } from "@/lib/queries/routine";
import { RoutineRunner } from "./routine-runner";

export default async function RotinaPage() {
  const session = await requireSession();
  const items = await getRoutineItems(session.user.organizationId);

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 py-10">
      <RoutineRunner items={items} />
    </div>
  );
}
