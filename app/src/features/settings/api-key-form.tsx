import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { TextField } from '../../components/ui/text-field';

type Props = {
  value: string;
  /** The last four characters of a key already saved. The key itself never comes back. */
  saved?: string | null;
  error?: string | null;
  onChange: (value: string) => void;
  onReplace: () => void;
};

export function ApiKeyForm({ value, saved, error, onChange, onReplace }: Props) {
  return (
    <TextField
      label="API key"
      value={saved ? `\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 ${saved}` : value}
      onChangeText={onChange}
      editable={!saved}
      placeholder="Paste a key"
      autoCapitalize="none"
      autoCorrect={false}
      error={error}
      trailing={
        saved && !error ? (
          <Press onPress={onReplace} style={{ minHeight: 46, justifyContent: 'center' }}>
            <Txt variant="subheadline" weight="600" tone="accent">Replace</Txt>
          </Press>
        ) : null
      }
    />
  );
}
