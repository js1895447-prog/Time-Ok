import ClockLoader from '@/components/ClockLoader';

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <ClockLoader label="Loading" />
    </div>
  );
}
