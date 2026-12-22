import { useCallback, type InputHTMLAttributes, type ReactNode, type Ref } from "react";

type CheckBoxBaseProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "checked" | "ref"
> & {
  indeterminate?: boolean;
  label?: ReactNode;
  readOnly?: boolean;
  visible?: boolean;
  ref?: Ref<HTMLInputElement>;
};

export type CheckBoxProps =
  | (CheckBoxBaseProps & {
      triState?: false;
      checked?: boolean;
      onChange?: (checked: boolean) => void;
    })
  | (CheckBoxBaseProps & {
      triState: true;
      checked?: boolean | null;
      onChange?: (checked: boolean | null) => void;
    });

export function CheckBox({
  triState = false,
  checked = false,
  indeterminate = false,
  label,
  disabled = false,
  readOnly = false,
  visible = true,
  ref,
  onChange,
  className = "",
  style,
  ...rest
}: CheckBoxProps) {
  const isIndeterminate = triState ? checked === null || indeterminate : indeterminate;
  const isChecked = checked === true;

  const setInputRef = useCallback(
    (el: HTMLInputElement | null) => {
      if (el) {
        el.indeterminate = isIndeterminate;
      }
      if (typeof ref === "function") {
        ref(el);
      } else if (ref && typeof ref === "object") {
        (ref as { current: HTMLInputElement | null }).current = el;
      }
    },
    [isIndeterminate, ref],
  );

  if (!visible) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (readOnly || disabled) return;
    if (triState) {
      // Radzen tri-state cycle: false -> null -> true -> false
      const next: boolean | null =
        checked === false ? null : checked === null ? true : false;
      (onChange as ((value: boolean | null) => void) | undefined)?.(next);
    } else {
      (onChange as ((value: boolean) => void) | undefined)?.(e.target.checked);
    }
  };

  return (
    <label
      className={`dx-checkbox ${disabled ? "dx-checkbox--disabled" : ""} ${readOnly ? "dx-checkbox--readonly" : ""} ${className}`.trim()}
      style={style}
    >
      <input
        type="checkbox"
        checked={isChecked}
        disabled={disabled}
        aria-checked={isIndeterminate ? "mixed" : undefined}
        aria-readonly={readOnly || undefined}
        ref={setInputRef}
        onChange={handleChange}
        className="dx-checkbox__input"
        {...rest}
      />
      {label ? <span className="dx-checkbox__label">{label}</span> : null}
    </label>
  );
}
