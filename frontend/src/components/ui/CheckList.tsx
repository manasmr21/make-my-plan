import styles from './CheckList.module.css';

interface CheckListProps {
  items: readonly string[];
  variant: 'yes' | 'no';
  onDark?: boolean;
}

export function CheckList({ items, variant, onDark }: CheckListProps) {
  return (
    <ul className={[styles.list, onDark && styles.dark].filter(Boolean).join(' ')} role="list">
      {items.map((item) => (
        <li key={item}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            {variant === 'yes' ? (
              <>
                <circle cx="10" cy="10" r="10" fill="#1E5B47" />
                <path d="M5.6 10.4l3 3 5.8-6.2" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : (
              <>
                <circle cx="10" cy="10" r="9.25" fill="none" stroke="#7C8B84" strokeWidth="1.5" />
                <path d="M7 7l6 6M13 7l-6 6" stroke="#7C8B84" strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}
