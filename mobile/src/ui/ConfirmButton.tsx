import { useEffect, useState } from 'react';

import { Button } from './Button';

type Props = { label: string; confirmLabel: string; onConfirm: () => void };

/** For actions that cannot be undone: the first tap asks, the second tap within 4 seconds does it. */
export function ConfirmButton({ label, confirmLabel, onConfirm }: Props) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setAsking(false), 4000);
    return () => clearTimeout(timer);
  }, [asking]);
  return (
    <Button
      kind="quiet"
      label={asking ? confirmLabel : label}
      onPress={() => {
        if (asking) onConfirm();
        setAsking(!asking);
      }}
    />
  );
}
