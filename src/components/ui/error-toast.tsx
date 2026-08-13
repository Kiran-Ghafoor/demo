import { AlertCircle, X } from "lucide-react";
import { cssTransition, toast } from "react-toastify";

export const toastTransition = cssTransition({
    enter: "chattline-toast-enter",
    exit: "chattline-toast-exit",
    collapse: true,
    collapseDuration: 200,
});

interface ErrorToastProps {
    title: string;
    message: string;
    onClose?: () => void;
}

const ErrorToast = ({ title, message, onClose }: ErrorToastProps) => {
    return (
        <div className="flex items-start gap-3">
            <span className="mt-px flex size-6 shrink-0 items-center justify-center rounded-full bg-toast-error/10 text-toast-error">
                <AlertCircle className="size-4" strokeWidth={2} />
            </span>

            <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-toast-error-text">
                    {title}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-toast-error-text">
                    {message}
                </p>
            </div>

            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Dismiss notification"
                    className="-mr-1 -mt-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-toast-error-text/60 transition-colors duration-150 hover:bg-toast-error/10 hover:text-toast-error-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-toast-error/40"
                >
                    <X className="size-4" />
                </button>
            )}
        </div>
    );
};

export const showErrorToast = (title: string, message: string) => {
    toast.error(
        ({ closeToast }) => (
            <ErrorToast title={title} message={message} onClose={closeToast} />
        ),
        {
            icon: false,
            hideProgressBar: true,
            closeOnClick: false,
            closeButton: false,
            draggable: false,
            autoClose: 5000,
            pauseOnHover: true,
            className: "chattline-error-toast",
            transition: toastTransition,
        }
    );
};

export default ErrorToast;
