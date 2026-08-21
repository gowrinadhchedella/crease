import { CreateMatchForm } from "@/components/matches/CreateMatchForm";

export const metadata = { title: "Create a Match" };

export default function CreateMatchPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">Create a Match</h1>
      <p className="mt-1 text-sm text-muted">Fill your team by creating a match others can join.</p>

      <div className="mt-6">
        <CreateMatchForm />
      </div>
    </div>
  );
}
