import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, SectionTitle, Screen } from '@/components/ui';
import { isForProfile } from '@/data/profiles';
import type { Plan } from '@/data/types';
import { useAppStore } from '@/store/app-store';

export default function PlansScreen() {
  const { plans, profile } = useAppStore();
  const custom = plans.filter((p) => !p.builtIn);
  const builtIn = plans.filter((p) => p.builtIn);
  const recommended = builtIn.filter((p) => isForProfile(p.audience, profile.id));
  const others = builtIn.filter((p) => !isForProfile(p.audience, profile.id));

  return (
    <Screen>
      <Button title="Nový plán" icon="add" onPress={() => router.push('/plan/edit')} />
      {custom.length > 0 && <SectionTitle>Moje plány</SectionTitle>}
      {custom.map((p) => (
        <PlanCard key={p.id} plan={p} />
      ))}
      <SectionTitle>
        {profile.id === 'general' ? 'Připravené plány' : `Doporučeno pro profil ${profile.label}`}
      </SectionTitle>
      {recommended.map((p) => (
        <PlanCard key={p.id} plan={p} />
      ))}
      {others.length > 0 && <SectionTitle>Další plány</SectionTitle>}
      {others.map((p) => (
        <PlanCard key={p.id} plan={p} />
      ))}
    </Screen>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card onPress={() => router.push({ pathname: '/plan/[id]', params: { id: plan.id } })}>
      <ThemedText type="smallBold">{plan.name}</ThemedText>
      {!!plan.description && (
        <ThemedText type="small" themeColor="textSecondary">
          {plan.description}
        </ThemedText>
      )}
      <ThemedText type="small" themeColor="textSecondary">
        {plan.items.length} cviků · {plan.items.reduce((n, i) => n + i.sets, 0)} sérií
      </ThemedText>
    </Card>
  );
}
