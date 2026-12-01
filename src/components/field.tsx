import { Children, cloneElement, isValidElement } from "react";

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  children: React.ReactNode;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [error ? errorId : undefined, hintId]
    .filter(Boolean)
    .join(" ") || undefined;

  const control = Children.map(children, (child) => {
    if (!isValidElement<{
      id?: string;
      className?: string;
      "aria-describedby"?: string;
      "aria-invalid"?: boolean;
    }>(child)) {
      return child;
    }
    const isFile =
      "type" in child.props &&
      (child.props as { type?: string }).type === "file";
    return cloneElement(child, {
      id,
      "aria-describedby": describedBy,
      "aria-invalid": Boolean(error) || undefined,
      className: [
        isFile ? "file-control" : "input-control",
        child.props.className,
      ]
        .filter(Boolean)
        .join(" "),
    });
  });

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {control}
      {hint && !error ? (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
