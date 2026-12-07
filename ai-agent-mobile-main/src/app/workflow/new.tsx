import { useState } from 'react';

import { Screen } from '@/components/ui/Screen';
import { WorkflowForm } from '@/components/workflows/WorkflowForm';
import { useCreateWorkflow } from '@/hooks/useWorkflows';

export default function NewWorkflowScreen() {
  const create = useCreateWorkflow();
  const [busy, setBusy] = useState(false);

  return (
    <Screen
      title="New workflow"
      subtitle="Chain agents, tools, and approval gates into one playbook."
      back
    >
      <WorkflowForm
        showTemplates
        submitLabel="Create workflow"
        isSubmitting={busy || create.isPending}
        onSubmit={(values) => {
          setBusy(true);
          create.mutate(values, { onSettled: () => setBusy(false) });
        }}
      />
    </Screen>
  );
}
