import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Controller, useFieldArray, useForm, type Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDown, ArrowUp, FileScan, LifeBuoy, Plus, ReceiptText, Trash2 } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { FormInput, FormSelect, FormTextarea } from '@/components/ui/FormField';
import { Select } from '@/components/ui/Select';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { workflowSchema, type WorkflowFormValues } from '@/lib/validations/workflow';
import { agentRoles, availableTools, workflowStatuses, workflowTypes } from '@/types/workflow';

export const emptyWorkflow: WorkflowFormValues = {
  name: '',
  description: '',
  type: 'dispatch',
  status: 'draft',
  agents: [{ role: 'triage', prompt: '', tools: [] }],
};

export const workflowTemplates: {
  id: string;
  label: string;
  description: string;
  icon: typeof LifeBuoy;
  values: WorkflowFormValues;
}[] = [
  {
    id: 'support-triage',
    label: 'Support triage',
    description: 'Find the customer, decide the owner, and loop in dispatch.',
    icon: LifeBuoy,
    values: {
      name: 'Support triage',
      description: 'Triage every new support ticket and route it to the right resolver.',
      type: 'dispatch',
      status: 'draft',
      agents: [
        {
          role: 'triage',
          prompt:
            'Read the incoming ticket, look up the customer and their orders, and summarize the request in one sentence.',
          tools: ['ticket_lookup'],
        },
        {
          role: 'dispatch',
          prompt:
            'Choose the best resolver for this request using the slot search, then assign the ticket and note why.',
          tools: ['slot_search', 'assign_ticket'],
        },
      ],
    },
  },
  {
    id: 'refund-review',
    label: 'Refund review',
    description: 'Inspect the payment, prepare the refund, and pause for approval.',
    icon: ReceiptText,
    values: {
      name: 'Refund review',
      description: 'Check a refund request against the payment history before anything is sent.',
      type: 'dispatch',
      status: 'draft',
      agents: [
        {
          role: 'billing',
          prompt:
            'Find the matching invoice and payment, confirm the refund is valid, and prepare the exact amount.',
          tools: ['invoice_search', 'refund_api'],
        },
        {
          role: 'triage',
          prompt:
            'Write a short, friendly update for the customer explaining the decision and next step.',
          tools: ['ticket_lookup', 'email_sender'],
        },
      ],
    },
  },
  {
    id: 'document-intake',
    label: 'Document intake',
    description: 'Read a PDF, extract key fields, and flag low-confidence values.',
    icon: FileScan,
    values: {
      name: 'Document intake',
      description: 'Extract supplier, totals, dates, and line items from uploaded documents.',
      type: 'extraction',
      status: 'draft',
      agents: [
        {
          role: 'extractor',
          prompt:
            'Read the uploaded document and extract the supplier, invoice number, date, totals, and every line item.',
          tools: ['pdf_reader', 'ocr'],
        },
        {
          role: 'triage',
          prompt:
            'Validate the extracted fields, flag anything below 90% confidence, and summarize exceptions for review.',
          tools: ['ticket_lookup'],
        },
      ],
    },
  },
];

export function WorkflowForm({
  defaultValues = emptyWorkflow,
  onSubmit,
  isSubmitting,
  submitLabel,
  showTemplates = false,
}: {
  defaultValues?: WorkflowFormValues;
  onSubmit: (values: WorkflowFormValues) => void;
  isSubmitting?: boolean;
  submitLabel: string;
  showTemplates?: boolean;
}) {
  const { control, handleSubmit, reset } = useForm<WorkflowFormValues>({
    resolver: zodResolver(workflowSchema),
    defaultValues,
  });

  const { colors } = useTheme();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'agents' });

  return (
    <View style={styles.form}>
      {showTemplates ? (
        <Card>
          <CardHeader
            title="Start from a template"
            subtitle="Pre-filled agents, prompts, and tools you can edit before saving."
          />
          {workflowTemplates.map((template) => {
            const Icon = template.icon;
            return (
              <Pressable
                key={template.id}
                onPress={() => reset(template.values)}
                style={[styles.template, { borderColor: colors.border }]}
                accessibilityRole="button"
              >
                <Icon size={16} color={colors.brand1} />
                <View style={styles.templateText}>
                  <Text style={[styles.templateLabel, { color: colors.foreground }]}>
                    {template.label}
                  </Text>
                  <Text style={[styles.templateDescription, { color: colors.mutedForeground }]}>
                    {template.description}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </Card>
      ) : null}

      <Card>
        <CardHeader title="Details" />
        <FormInput control={control} name="name" label="Name" placeholder="Support triage" />
        <FormTextarea
          control={control}
          name="description"
          label="Description"
          placeholder="What does this playbook do?"
          rows={3}
        />
        <FormSelect
          control={control}
          name="type"
          label="Type"
          options={workflowTypes.map((t) => ({ value: t, label: t }))}
        />
        <FormSelect
          control={control}
          name="status"
          label="Status"
          options={workflowStatuses.map((s) => ({ value: s, label: s }))}
          hint="Only active workflows can be run."
        />
      </Card>

      <View style={styles.agentsHeader}>
        <Text style={[styles.agentsTitle, { color: colors.foreground }]}>Agents</Text>
        <Button
          label="Add agent"
          variant="outline"
          size="sm"
          onPress={() => append({ role: 'triage', prompt: '', tools: [] })}
          icon={<Plus size={14} color={colors.foreground} />}
        />
      </View>

      {fields.map((field, index) => (
        <AgentStep
          key={field.id}
          control={control}
          index={index}
          total={fields.length}
          onRemove={() => remove(index)}
          onMoveUp={() => move(index, index - 1)}
          onMoveDown={() => move(index, index + 1)}
        />
      ))}

      <Button
        label={isSubmitting ? 'Saving…' : submitLabel}
        onPress={() => void handleSubmit(onSubmit)()}
        loading={isSubmitting}
        disabled={isSubmitting}
        fullWidth
        size="lg"
      />
    </View>
  );
}

function AgentStep({
  control,
  index,
  total,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  control: Control<WorkflowFormValues>;
  index: number;
  total: number;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Card>
      <CardHeader
        title={`Step ${index + 1}`}
        action={
          <View style={styles.stepActions}>
            <Pressable onPress={onMoveUp} disabled={index === 0} hitSlop={8}>
              <ArrowUp size={16} color={index === 0 ? colors.muted : colors.foreground} />
            </Pressable>
            <Pressable onPress={onMoveDown} disabled={index === total - 1} hitSlop={8}>
              <ArrowDown
                size={16}
                color={index === total - 1 ? colors.muted : colors.foreground}
              />
            </Pressable>
            <Pressable onPress={onRemove} disabled={total === 1} hitSlop={8}>
              <Trash2 size={16} color={total === 1 ? colors.muted : colors.destructive} />
            </Pressable>
          </View>
        }
      />

      <Controller
        control={control}
        name={`agents.${index}.role`}
        render={({ field }) => (
          <Select
            label="Role"
            value={field.value}
            options={agentRoles.map((r) => ({ value: r, label: r }))}
            onChange={field.onChange}
          />
        )}
      />

      <FormTextarea
        control={control}
        name={`agents.${index}.prompt`}
        label="Prompt"
        placeholder="What should this agent do?"
        rows={4}
      />

      <Controller
        control={control}
        name={`agents.${index}.tools`}
        render={({ field }) => (
          <View style={styles.toolsBlock}>
            <Text style={[styles.toolsLabel, { color: colors.foreground }]}>Tools</Text>
            <View style={styles.tools}>
              {availableTools.map((tool) => {
                const selected = (field.value ?? []).includes(tool);
                return (
                  <Pressable
                    key={tool}
                    onPress={() =>
                      field.onChange(
                        selected
                          ? (field.value ?? []).filter((t: string) => t !== tool)
                          : [...(field.value ?? []), tool],
                      )
                    }
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    style={[
                      styles.tool,
                      {
                        borderColor: selected ? colors.primary : colors.border,
                        backgroundColor: selected ? colors.accent : 'transparent',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.toolText,
                        { color: selected ? colors.accentForeground : colors.mutedForeground },
                      ]}
                    >
                      {tool}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  template: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  templateText: { flex: 1, gap: 2 },
  templateLabel: { fontSize: 14, fontWeight: '600' },
  templateDescription: { fontSize: 12, lineHeight: 17 },
  agentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  agentsTitle: { fontSize: 18, fontWeight: '700' },
  stepActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  toolsBlock: { gap: 6 },
  toolsLabel: { fontSize: 13, fontWeight: '600' },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tool: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  toolText: { fontSize: 11, fontWeight: '500' },
});
