import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import { WorkflowForm } from '@/components/workflows/WorkflowForm';
import { useUpdateWorkflow, useWorkflow } from '@/hooks/useWorkflows';

export default function EditWorkflowScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: workflow, isLoading, isError, refetch } = useWorkflow(id ?? null);
  const update = useUpdateWorkflow(id ?? '');
  const [busy, setBusy] = useState(false);

  if (isLoading) {
    return (
      <Screen title="Edit workflow" back>
        <Skeleton height={80} />
        <Skeleton height={160} />
      </Screen>
    );
  }

  if (isError || !workflow) {
    return (
      <Screen title="Edit workflow" back>
        <ErrorState message="Could not load this workflow." onRetry={() => void refetch()} />
      </Screen>
    );
  }

  return (
    <Screen title="Edit workflow" subtitle={`${workflow.id} · ${workflow.name}`} back>
      <WorkflowForm
        defaultValues={{
          name: workflow.name,
          description: workflow.description,
          type: workflow.type,
          status: workflow.status,
          agents: workflow.agents,
        }}
        submitLabel="Save changes"
        isSubmitting={busy || update.isPending}
        onSubmit={(values) => {
          setBusy(true);
          update.mutate(values, { onSettled: () => setBusy(false) });
        }}
      />
    </Screen>
  );
}
