import { SkeletonGrid } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Campus events</h2>
      <SkeletonGrid count={6} />
    </div>
  );
}
