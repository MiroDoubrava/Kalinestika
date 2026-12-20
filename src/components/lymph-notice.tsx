import { ThemedText } from './themed-text';
import { Card } from './ui';

/** Upozornění ke cvikům na lymfu. */
export function LymphNotice() {
  return (
    <Card>
      <ThemedText type="smallBold">💧 Cviky na lymfu</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Lymfu pohání pohyb svalů, hlavně lýtek, a hluboké dýchání. Cvič jemně a rytmicky, bez bolesti. Pomáhá
        i dostatek vody během dne.
      </ThemedText>
      <ThemedText type="small" themeColor="danger">
        Máš-li lymfedém, jsi po léčbě rakoviny nebo po operaci lymfatických uzlin, máš akutní zánět, trombózu
        či horečku, nebo ti otok rychle přibývá, poraď se před cvičením s lékařem nebo fyzioterapeutem.
      </ThemedText>
    </Card>
  );
}
