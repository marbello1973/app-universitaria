import React from "react";
import styles from "./Card.module.css";

interface CardProps {
    children: React.ReactNode;
    onClick?: (e: React.MouseEvent) => void;
    className?: string;
    style?: React.CSSProperties;
}


export default function Card({ children, onClick, className, style }: CardProps) {
    return (
        <div className={`${styles.card} ${className || ""} ${onClick ? styles.clickable : ""}`}
            onClick={onClick}
            style={style}
        >
            {children}
        </div>
    )
}

// Sub-componentes para mantener el orden interno
export function CardHeader({ children }: { children: React.ReactNode }) {
    return <div className={styles.cardHeader}>{children}</div>;
}

export function CardBody({ children }: { children: React.ReactNode }) {
    return <div className={styles.cardBody}>{children}</div>;
}

export function CardFooter({ children, onClick, style }: CardProps) {
    return <div
        className={styles.cardFooter}
        onClick={onClick} style={style}>
        {children}
    </div>;
}
