import styles from './PlanComparisonGrid.module.css';

interface PlanComparisonGridProps {
  plans: readonly (readonly [plan: string, features: readonly string[]])[];
}

export function PlanComparisonGrid({ plans }: PlanComparisonGridProps) {
  return (
    <div className={styles.plans}>
      {plans.map(([plan, features]) => (
        <div key={plan}>
          <h5>{plan}</h5>
          <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
