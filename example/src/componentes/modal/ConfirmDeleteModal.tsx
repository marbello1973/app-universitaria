// ConfirmDeleteModal.tsx
import styles from "./ConfirmDeleteModal.module.css";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  periodoNombre: string;
  isLoading?: boolean;
}

const ConfirmDeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  periodoNombre,
  isLoading = false,
}: ConfirmDeleteModalProps) => {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h3 className={styles.title}>Confirmar eliminación</h3>

        <p className={styles.message}>
          ¿Estás seguro que deseas eliminar el período{" "}
          <strong>"{periodoNombre}"</strong>?
        </p>

        <p className={styles.warning}>Esta acción no se puede deshacer.</p>

        <div className={styles.actions}>
          <button
            onClick={onClose}
            className={styles.cancelButton}
            disabled={isLoading}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className={styles.deleteButton}
            disabled={isLoading}
          >
            {isLoading ? "Eliminando..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
