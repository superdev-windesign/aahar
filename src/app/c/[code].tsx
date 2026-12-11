import { Redirect, useLocalSearchParams } from 'expo-router';

/** The cook invite link https://<server>/c/CODE, when the installed app opens it: join with the code. */
export default function InviteLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <Redirect href={{ pathname: '/cook/join', params: { code: String(code ?? '') } }} />;
}
