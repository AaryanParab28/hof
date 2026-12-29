import { useEffect, useState } from 'react';
import { hasCheckedIn, rememberCheckIn } from '../../lib/guestSession';
import { GuestGate } from './GuestGate';
import { QrMenu } from './QrMenu';

/** Table QR landing page: name + phone first, then the menu. */
export default function QrPage() {
  const [isCheckedIn, setIsCheckedIn] = useState(hasCheckedIn);

  useEffect(() => {
    if (isCheckedIn) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [isCheckedIn]);

  if (isCheckedIn) return <QrMenu />;

  return (
    <GuestGate
      onCheckedIn={() => {
        rememberCheckIn();
        setIsCheckedIn(true);
      }}
    />
  );
}
