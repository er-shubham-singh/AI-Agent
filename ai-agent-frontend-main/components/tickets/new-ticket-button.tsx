'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/auth-provider';
import { NewTicketDialog } from './new-ticket-dialog';

/** Shown only to roles that are allowed to create tickets. */
export function NewTicketButton() {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);

  if (!can('tickets:create')) return null;

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        New ticket
      </Button>
      <NewTicketDialog open={open} onOpenChange={setOpen} />
    </>
  );
}