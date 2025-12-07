import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "@/lib/utils";

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  steps = [], // array of { value, label }
  onValueChange,
  ...props
}) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
        ? defaultValue
        : [min, max],
    [value, defaultValue, min, max]
  );

  // track current single value for highlighting steps (supports controlled/uncontrolled)
  const isControlled = value !== undefined;
  const initial = Array.isArray(value)
    ? value[0]
    : Array.isArray(defaultValue)
    ? defaultValue[0]
    : min;
  const [internalValue, setInternalValue] = React.useState(initial);

  React.useEffect(() => {
    if (isControlled) {
      setInternalValue(Array.isArray(value) ? value[0] : value || min);
    }
  }, [isControlled, value, min]);

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className
      )}
      onValueChange={(val) => {
        // val is array when using radix slider; update internal for step highlighting
        const v = Array.isArray(val) ? val[0] : val;
        if (!isControlled) setInternalValue(v);
        if (typeof onValueChange === "function") onValueChange(val);
      }}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "bg-purple-200 relative grow overflow-hidden rounded-full data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={cn(
            "bg-purple-500 absolute rounded-full data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          )}
        />
      </SliderPrimitive.Track>
      {/* steps / ticks */}
      {Array.isArray(steps) && steps.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-2 pointer-events-none">
          <div className="relative w-full h-6">
            {steps.map((s, i) => {
              const pct = ((s.value - min) / (max - min)) * 100;
              const nearest =
                Math.abs((internalValue || min) - s.value) <=
                Math.max(1, (max - min) / 20);
              return (
                <div
                  key={i}
                  style={{ left: `${pct}%` }}
                  className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                >
                  <div
                    className={cn(
                      "w-0.5 h-3 rounded bg-neutral-400",
                      nearest && "bg-purple-500 h-4"
                    )}
                  />
                  <div
                    className={cn(
                      "mt-1 text-xs text-neutral-400 leading-none whitespace-nowrap",
                      nearest && "text-purple-400 font-semibold"
                    )}
                    style={{ transform: "translateY(2px)" }}
                  >
                    {s.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className="border-primary ring-ring/50 block size-4 shrink-0 rounded-full border bg-white shadow-sm transition-[color,box-shadow] hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
