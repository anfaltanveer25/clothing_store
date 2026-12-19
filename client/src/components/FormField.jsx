export default function FormField({ label, id, error, as = 'input', children, ...props }) {
  const Tag = as;
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={id} aria-invalid={!!error} {...props}>
        {children}
      </Tag>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}