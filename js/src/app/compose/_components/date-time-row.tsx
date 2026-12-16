import { useId } from "react";

import { FormRow, inlineInputClass } from "@/app/compose/_components/form-row";

interface DateTimeRowProps {
  label: string;
  value: string;
  allDay: boolean;
  onChange: (value: string) => void;
}

function splitValue(value: string): { day: string; time: string } {
  const [day = "", time = ""] = value.split("T");

  return { day, time: time.slice(0, 5) };
}

export function DateTimeRow({ label, value, allDay, onChange }: DateTimeRowProps) {
  const id = useId();
  const { day, time } = splitValue(value);

  return (
    <FormRow label={label} htmlFor={id} className="pl-12">
      <div className="flex shrink-0 items-center gap-1.5">
        <input
          id={id}
          type="date"
          aria-label={`${label} date`}
          value={day}
          onChange={(event) => {
            onChange(allDay ? event.target.value : `${event.target.value}T${time}`);
          }}
          className={inlineInputClass}
        />
        {allDay ? null : (
          <input
            type="time"
            aria-label={`${label} time`}
            step={300}
            value={time}
            onChange={(event) => {
              onChange(`${day}T${event.target.value}`);
            }}
            className={inlineInputClass}
          />
        )}
      </div>
    </FormRow>
  );
}
