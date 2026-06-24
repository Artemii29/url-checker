interface ErrorAlertProps {
  message: string;
  onClose: () => void;
}

export function ErrorAlert({ message, onClose }: ErrorAlertProps) {
  return (
    <div className="alert" role="alert">
      <span className="alert__text">{message}</span>
      <button className="alert__close" type="button" onClick={onClose} aria-label="Закрыть">
        &times;
      </button>
    </div>
  );
}
