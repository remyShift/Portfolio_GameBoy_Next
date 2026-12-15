import ExtremePivotLeft from './ExtremePivotLeft';
import PivotLeft from './PivotLeft';
import MiddlePivot from './MiddlePivot';
import PivotRight from './PivotRight';
import ExtremePivotRight from './ExtremePivotRight';

export default function Pivot() {
  return (
    <div className="flex h-[9%] w-full items-end rounded-b-lg shadow-shadowsPiv sm:h-[12%] sm:rounded-b-xl md:h-[15%] md:rounded-b-3xl md:shadow-shadowPivBigger lg:h-[20%]">
      <ExtremePivotLeft />
      <PivotLeft />
      <MiddlePivot />
      <PivotRight />
      <ExtremePivotRight />
    </div>
  );
}
